import {
	readComponentType,
	readDesignator,
	readFootprint,
	readName,
	readNet,
	readNoConnected,
	readOtherProperty,
	readPinName,
	readPinNumber,
	readPrimitiveId,
	readPrimitiveType,
	readSymbol,
	readUniqueId,
} from './eda-access'
import type { SelectedComponentDebug, SelectedComponentPinDebug } from '../types/signal'

async function getSelectedPrimitives(): Promise<ISCH_Primitive[]> {
	try {
		return await eda.sch_SelectControl.refactorGetAllSelectedPrimitives()
	}
	catch {
		return eda.sch_SelectControl.getAllSelectedPrimitives()
	}
}

function isComponentPrimitive(primitive: unknown): boolean {
	if (readPrimitiveType(primitive) !== ESCH_PrimitiveType.COMPONENT)
		return false

	return readComponentType(primitive) === ESCH_PrimitiveComponentType.COMPONENT
}

function normalizePin(pin: unknown): SelectedComponentPinDebug {
	return {
		primitiveId: readPrimitiveId(pin) ?? '',
		pinNumber: readPinNumber(pin) ?? '',
		pinName: readPinName(pin) ?? '',
		noConnected: readNoConnected(pin) ?? false,
	}
}

async function resolveComponent(primitiveId: string): Promise<ISCH_PrimitiveComponent | undefined> {
	return eda.sch_PrimitiveComponent.get(primitiveId)
}

async function resolveComponentPins(component: unknown): Promise<SelectedComponentPinDebug[]> {
	const primitiveId = readPrimitiveId(component)
	if (!primitiveId)
		return []

	const pins = await eda.sch_PrimitiveComponent.getAllPinsByPrimitiveId(primitiveId)
	return (pins ?? []).map(normalizePin)
}

function normalizeComponent(component: unknown, pins: SelectedComponentPinDebug[]): SelectedComponentDebug {
	return {
		primitiveId: readPrimitiveId(component) ?? '',
		designator: readDesignator(component) ?? '',
		name: readName(component) ?? '',
		componentType: readComponentType(component) ?? '',
		net: readNet(component),
		uniqueId: readUniqueId(component),
		symbol: readSymbol(component),
		footprint: readFootprint(component),
		otherProperty: readOtherProperty(component),
		pins,
	}
}

async function resolveComponentsByIds(primitiveIds: string[]): Promise<SelectedComponentDebug[]> {
	const components = await Promise.all(primitiveIds.map(resolveComponent))

	return Promise.all(components
		.filter((component): component is ISCH_PrimitiveComponent => Boolean(component))
		.map(async component => normalizeComponent(component, await resolveComponentPins(component))))
}

export async function loadSelectedComponents(): Promise<SelectedComponentDebug[]> {
	const primitives = await getSelectedPrimitives()
	const directComponents = primitives.filter(isComponentPrimitive)
	const directNormalized = await Promise.all(directComponents.map(async component => normalizeComponent(component, await resolveComponentPins(component))))
	const validDirect = directNormalized.filter(component => Boolean(component.primitiveId))
	if (validDirect.length)
		return validDirect

	const primitiveIds = primitives.map(readPrimitiveId).filter((primitiveId): primitiveId is string => Boolean(primitiveId))
	return resolveComponentsByIds(primitiveIds)
}

export async function loadCurrentPageComponents(): Promise<SelectedComponentDebug[]> {
	const primitiveIds = await eda.sch_PrimitiveComponent.getAllPrimitiveId(ESCH_PrimitiveComponentType.COMPONENT, false)
	return resolveComponentsByIds(primitiveIds)
}
