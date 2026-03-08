import { t } from '../core/i18n'
import { loadNetlistArtifact } from '../core/netlist-loader'
import { parseJlcedaNetlist } from '../core/netlist-parser'
import { buildConnectionGroups } from '../core/relation-builder'
import { showResultInIFrame } from '../core/result-view'
import { loadSelectedComponents } from '../core/selection'

async function exportConnectionsInternal(): Promise<void> {
	const dialogTitle = await t('dialog.export.title')
	const selectedComponents = await loadSelectedComponents()
	if (selectedComponents.length < 2) {
		eda.sys_Dialog.showInformationMessage(await t('dialog.export.selectAtLeastTwo'), dialogTitle)
		return
	}

	const jlcedaNetlist = await loadNetlistArtifact(ESYS_NetlistType.JLCEDA_PRO, 'signal-export-jlceda.net')
	if (!jlcedaNetlist) {
		eda.sys_Dialog.showInformationMessage(await t('dialog.export.netlistUnavailable'), dialogTitle)
		return
	}

	const parsed = parseJlcedaNetlist(jlcedaNetlist.text)
	const groups = buildConnectionGroups(selectedComponents, parsed.pinToNet, parsed.deviceNameByDesignator)
	if (!groups.length) {
		eda.sys_Dialog.showInformationMessage(await t('dialog.export.noConnections'), dialogTitle)
		return
	}

	await showResultInIFrame(groups)
}

export async function exportConnections(): Promise<void> {
	try {
		await exportConnectionsInternal()
	}
	catch (error) {
		const message = error instanceof Error ? error.message : String(error)
		eda.sys_Dialog.showInformationMessage(await t('dialog.export.failed', message), await t('dialog.export.title'))
	}
}
