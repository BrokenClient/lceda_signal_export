import type { NetConnectionGroup, ResolvedPinConnection, SelectedComponentDebug } from '../types/signal'
import { toPinKey } from './netlist-parser'

function compareText(left: string, right: string): number {
	return left.localeCompare(right, undefined, { numeric: true, sensitivity: 'base' })
}

function sortMembers(members: ResolvedPinConnection[]): ResolvedPinConnection[] {
	return [...members].sort((left, right) => {
		const designatorCompare = compareText(left.designator, right.designator)
		if (designatorCompare !== 0)
			return designatorCompare

		const pinNumberCompare = compareText(left.pinNumber, right.pinNumber)
		if (pinNumberCompare !== 0)
			return pinNumberCompare

		return compareText(left.pinName, right.pinName)
	})
}

function resolveComponentDisplayName(component: SelectedComponentDebug, deviceNameByDesignator: Map<string, string>): string {
	const deviceName = deviceNameByDesignator.get(component.designator)
	if (deviceName)
		return deviceName

	const localDeviceName = component.otherProperty?.DeviceName
	if (typeof localDeviceName === 'string' && localDeviceName.trim())
		return localDeviceName.trim()

	return component.designator
}

export function buildConnectionGroups(
	selectedComponents: SelectedComponentDebug[],
	pinToNet: Map<string, string>,
	deviceNameByDesignator: Map<string, string>,
): NetConnectionGroup[] {
	const netMap = new Map<string, ResolvedPinConnection[]>()

	for (const component of selectedComponents) {
		const componentDisplayName = resolveComponentDisplayName(component, deviceNameByDesignator)

		for (const pin of component.pins) {
			if (pin.noConnected)
				continue

			const netName = pinToNet.get(toPinKey(component.designator, pin.pinNumber))
			if (!netName)
				continue

			const members = netMap.get(netName) ?? []
			members.push({
				designator: component.designator,
				componentName: componentDisplayName,
				pinNumber: pin.pinNumber,
				pinName: pin.pinName,
				netName,
			})
			netMap.set(netName, members)
		}
	}

	return [...netMap.entries()]
		.map(([netName, members]) => ({
			netName,
			members: sortMembers(members),
			attachments: [],
		}))
		.filter((group) => {
			const distinctDesignators = new Set(group.members.map(item => item.designator))
			return distinctDesignators.size >= 2
		})
		.sort((left, right) => compareText(left.netName, right.netName))
}
