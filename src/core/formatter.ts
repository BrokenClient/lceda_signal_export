import type { NetAttachment, NetConnectionGroup } from '../types/signal'

function formatPinLabel(pinName: string, pinNumber: string): string {
	if (pinName && pinNumber)
		return `${pinName} [${pinNumber}]`
	if (pinName)
		return pinName
	if (pinNumber)
		return `[${pinNumber}]`
	return '<unknown pin>'
}

function formatAttachment(attachment: NetAttachment): string {
	const value = attachment.value ? `${attachment.value} ` : ''
	return `  --- ${attachment.by} ${value}-> ${attachment.terminal}`.replace(/\s+/g, ' ').replace(' ---', '  ---')
}

function collectComponentColumns(groups: NetConnectionGroup[]): string[] {
	const columns: string[] = []
	const seen = new Set<string>()

	for (const group of groups) {
		for (const member of group.members) {
			if (!seen.has(member.componentName)) {
				seen.add(member.componentName)
				columns.push(member.componentName)
			}
		}
	}

	return columns
}

function getColumnWidths(rows: string[][]): number[] {
	const widths: number[] = []

	for (const row of rows) {
		for (const [index, cell] of row.entries()) {
			const minWidth = 3
			widths[index] = Math.max(widths[index] ?? minWidth, cell.length, minWidth)
		}
	}

	return widths
}

function formatAlignedRow(row: string[], widths: number[]): string {
	return `| ${row.map((cell, index) => cell.padEnd(widths[index], ' ')).join(' | ')} |`
}

export function formatConnectionGroupsAsList(groups: NetConnectionGroup[]): string {
	if (!groups.length)
		return ''

	return groups.map((group) => {
		const lines = [
			`<${group.netName}>`,
			...group.members.map(member => `- ${member.componentName}:${formatPinLabel(member.pinName, member.pinNumber)}`),
		]

		if (group.attachments.length)
			lines.push(...group.attachments.map(formatAttachment))

		return lines.join('\n')
	}).join('\n\n')
}

export function formatConnectionGroupsAsTable(groups: NetConnectionGroup[]): string {
	if (!groups.length)
		return ''

	const columns = collectComponentColumns(groups)
	const header = ['id', 'net', ...columns]
	const rows = groups.map((group, index) => {
		const memberMap = new Map<string, string[]>()
		for (const member of group.members) {
			const items = memberMap.get(member.componentName) ?? []
			items.push(formatPinLabel(member.pinName, member.pinNumber))
			memberMap.set(member.componentName, items)
		}

		return [
			String(index),
			group.netName,
			...columns.map(column => (memberMap.get(column) ?? []).join(' / ')),
		]
	})
	const widths = getColumnWidths([header, ...rows])
	const separator = widths.map(width => '-'.repeat(width))

	return [
		formatAlignedRow(header, widths),
		formatAlignedRow(separator, widths),
		...rows.map(row => formatAlignedRow(row, widths)),
	].join('\n')
}

export function formatConnectionGroups(groups: NetConnectionGroup[]): string {
	return formatConnectionGroupsAsList(groups)
}
