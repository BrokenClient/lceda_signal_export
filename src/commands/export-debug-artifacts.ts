import { loadNetlistArtifact } from '../core/netlist-loader'
import { loadSelectedComponents } from '../core/selection'
import type { SelectedComponentDebug } from '../types/signal'

function formatComponent(component: SelectedComponentDebug): string {
	const pins = component.pins.length
		? component.pins.map(pin => `  - [${pin.pinNumber || '?'}] ${pin.pinName || '<empty>'} | noConnected=${pin.noConnected}`).join('\n')
		: '  - <no pins>'

	const details = [
		component.symbol ? `- symbol: ${component.symbol.libraryUuid}/${component.symbol.uuid}` : '',
		component.footprint ? `- footprint: ${component.footprint.libraryUuid}/${component.footprint.uuid}` : '',
		component.otherProperty ? `- otherProperty: ${JSON.stringify(component.otherProperty)}` : '',
	].filter(Boolean)

	return [
		`### ${component.designator || '<no designator>'} / ${component.name || '<no name>'}`,
		`- primitiveId: ${component.primitiveId}`,
		`- componentType: ${component.componentType}`,
		`- net: ${component.net ?? '<undefined>'}`,
		`- uniqueId: ${component.uniqueId ?? '<undefined>'}`,
		...details,
		'- pins:',
		pins,
	].join('\n')
}

function formatNetlistPreview(title: string, netlistText: string): string {
	const preview = netlistText.length > 4000
		? `${netlistText.slice(0, 4000)}\n\n...<truncated>`
		: netlistText

	return [`## ${title}`, '', '```text', preview, '```'].join('\n')
}

function buildDebugReport(selectedComponents: SelectedComponentDebug[], jlcedaNetlistText?: string, padsNetlistText?: string): string {
	const sections = [
		'# Signal Export Debug Report',
		'',
		`- generatedAt: ${new Date().toISOString()}`,
		`- selectedComponentCount: ${selectedComponents.length}`,
		'',
		'## Selected Components',
		'',
		selectedComponents.length
			? selectedComponents.map(formatComponent).join('\n\n')
			: 'No schematic components are currently selected.',
	]

	if (jlcedaNetlistText)
		sections.push('', formatNetlistPreview('Netlist Preview - JLCEDA_PRO', jlcedaNetlistText))

	if (padsNetlistText)
		sections.push('', formatNetlistPreview('Netlist Preview - PADS', padsNetlistText))

	return sections.join('\n')
}

async function saveTextFile(content: string, fileName: string): Promise<void> {
	const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
	await eda.sys_FileSystem.saveFile(blob, fileName)
}

export async function exportDebugArtifacts(): Promise<void> {
	try {
		eda.sys_Message.showToastMessage('正在导出调试信息...', ESYS_ToastMessageType.INFO, 2)

		const selectedComponents = await loadSelectedComponents()
		if (!selectedComponents.length) {
			eda.sys_Dialog.showInformationMessage('当前未选中普通器件。请先在原理图中选中一个或多个器件。', 'Signal Export Debug')
			return
		}

		const [jlcedaNetlist, padsNetlist] = await Promise.all([
			loadNetlistArtifact(ESYS_NetlistType.JLCEDA_PRO, 'signal-export-debug-jlceda.net'),
			loadNetlistArtifact(ESYS_NetlistType.PADS, 'signal-export-debug-pads.net'),
		])

		const report = buildDebugReport(selectedComponents, jlcedaNetlist?.text, padsNetlist?.text)
		await saveTextFile(report, 'signal-export-debug.md')

		if (jlcedaNetlist)
			await eda.sys_FileSystem.saveFile(jlcedaNetlist.file, 'signal-export-debug-jlceda.net')

		if (padsNetlist)
			await eda.sys_FileSystem.saveFile(padsNetlist.file, 'signal-export-debug-pads.net')

		const exportedFiles = [
			'signal-export-debug.md',
			jlcedaNetlist ? 'signal-export-debug-jlceda.net' : '',
			padsNetlist ? 'signal-export-debug-pads.net' : '',
		].filter(Boolean)

		eda.sys_Dialog.showInformationMessage(
			[
				`已导出 ${selectedComponents.length} 个选中器件的调试信息。`,
				`文件：${exportedFiles.join(', ')}`,
				jlcedaNetlist ? `JLCEDA_PRO 网表长度：${jlcedaNetlist.text.length}` : 'JLCEDA_PRO 网表导出失败。',
				padsNetlist ? `PADS 网表长度：${padsNetlist.text.length}` : 'PADS 网表导出失败。',
			].join('\n'),
			'Signal Export Debug',
		)
	}
	catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		eda.sys_Dialog.showInformationMessage(`导出调试信息失败：${message}`, 'Signal Export Debug')
	}
}
