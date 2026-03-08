import type { NetAttachment, NetConnectionGroup, SelectedComponentDebug } from '../types/signal'

const GROUND_NETS = new Set(['GND', 'AGND', 'DGND', 'PGND'])
const POWER_NET_HINTS = ['VCC', 'VDD', 'VPP', 'VBAT', '3V3', '5V', '1V8', '2V8', 'VIN']
const VALUE_KEYS = ['Value', 'Resistance', 'Resistor', '阻值']

function normalizeNetName(netName: string): string {
	return netName.trim().toUpperCase()
}

function isGroundNet(netName: string): boolean {
	return GROUND_NETS.has(normalizeNetName(netName))
}

function isPowerNet(netName: string): boolean {
	const normalized = normalizeNetName(netName)
	return POWER_NET_HINTS.some(hint => normalized.includes(hint))
}

function isResistor(component: SelectedComponentDebug): boolean {
	return /^R\d+/i.test(component.designator)
}

function getResistorValue(component: SelectedComponentDebug): string | undefined {
	const props = component.otherProperty
	if (!props)
		return undefined

	for (const key of VALUE_KEYS) {
		const value = props[key]
		if (typeof value === 'string' && value.trim())
			return value.trim()
	}

	return undefined
}

export function attachPullHints(groups: NetConnectionGroup[], pageComponents: SelectedComponentDebug[], pinToNet: Map<string, string>): NetConnectionGroup[] {
	const attachmentsByNet = new Map<string, NetAttachment[]>()

	for (const component of pageComponents) {
		if (!isResistor(component) || component.pins.length !== 2)
			continue

		const [leftPin, rightPin] = component.pins
		const leftNet = pinToNet.get(`${component.designator}__${leftPin.pinNumber}`)
		const rightNet = pinToNet.get(`${component.designator}__${rightPin.pinNumber}`)
		if (!leftNet || !rightNet || leftNet === rightNet)
			continue

		const value = getResistorValue(component)
		const resistorName = value ? `${component.designator}(${value})` : component.designator

		if (isGroundNet(rightNet) && !isGroundNet(leftNet) && !isPowerNet(leftNet)) {
			const items = attachmentsByNet.get(leftNet) ?? []
			items.push({ type: 'pulldown', value, terminal: rightNet, by: resistorName })
			attachmentsByNet.set(leftNet, items)
			continue
		}

		if (isGroundNet(leftNet) && !isGroundNet(rightNet) && !isPowerNet(rightNet)) {
			const items = attachmentsByNet.get(rightNet) ?? []
			items.push({ type: 'pulldown', value, terminal: leftNet, by: resistorName })
			attachmentsByNet.set(rightNet, items)
			continue
		}

		if (isPowerNet(rightNet) && !isPowerNet(leftNet) && !isGroundNet(leftNet)) {
			const items = attachmentsByNet.get(leftNet) ?? []
			items.push({ type: 'pullup', value, terminal: rightNet, by: resistorName })
			attachmentsByNet.set(leftNet, items)
			continue
		}

		if (isPowerNet(leftNet) && !isPowerNet(rightNet) && !isGroundNet(rightNet)) {
			const items = attachmentsByNet.get(rightNet) ?? []
			items.push({ type: 'pullup', value, terminal: leftNet, by: resistorName })
			attachmentsByNet.set(rightNet, items)
		}
	}

	return groups.map(group => ({
		...group,
		attachments: attachmentsByNet.get(group.netName) ?? [],
	}))
}
