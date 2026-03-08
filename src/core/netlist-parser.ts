import type { NetMemberRef } from '../types/signal'

export interface ParsedJlcedaNetlist {
	nets: Map<string, NetMemberRef[]>
	pinToNet: Map<string, string>
	deviceNameByDesignator: Map<string, string>
}

type JlcedaNetlistComponent = {
	props?: {
		Designator?: string
		DeviceName?: string
	}
	pinInfoMap?: Record<string, {
		name?: string
		number?: string
		net?: string
	}>
}

type JlcedaNetlistDocument = {
	components?: Record<string, JlcedaNetlistComponent>
}

function buildPinKey(designator: string, pinNumber: string): string {
	return `${designator}__${pinNumber}`
}

function appendNetMember(nets: Map<string, NetMemberRef[]>, netName: string, member: NetMemberRef): void {
	const existing = nets.get(netName) ?? []
	existing.push(member)
	nets.set(netName, existing)
}

export function parseJlcedaNetlist(netlistText: string): ParsedJlcedaNetlist {
	const nets = new Map<string, NetMemberRef[]>()
	const pinToNet = new Map<string, string>()
	const deviceNameByDesignator = new Map<string, string>()
	const document = JSON.parse(netlistText) as JlcedaNetlistDocument
	const components = document.components ?? {}

	for (const component of Object.values(components)) {
		const designator = component.props?.Designator?.trim()
		if (!designator)
			continue

		const deviceName = component.props?.DeviceName?.trim()
		if (deviceName)
			deviceNameByDesignator.set(designator, deviceName)

		const pinInfoMap = component.pinInfoMap ?? {}
		for (const pin of Object.values(pinInfoMap)) {
			const pinNumber = pin.number?.trim()
			const netName = pin.net?.trim()
			if (!pinNumber || !netName)
				continue

			const member = { designator, pinNumber }
			appendNetMember(nets, netName, member)
			pinToNet.set(buildPinKey(designator, pinNumber), netName)
		}
	}

	return {
		nets,
		pinToNet,
		deviceNameByDesignator,
	}
}

export function toPinKey(designator: string, pinNumber: string): string {
	return buildPinKey(designator, pinNumber)
}
