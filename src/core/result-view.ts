import { t } from './i18n'
import type { NetConnectionGroup } from '../types/signal'

const SIGNAL_EXPORT_IFRAME_ID = 'signal-export-result'
const SIGNAL_EXPORT_GROUPS_KEY = 'signal-export-result-groups'
const SIGNAL_EXPORT_META_KEY = 'signal-export-result-meta'

function getStorage(): Storage | undefined {
	const scope = globalThis as typeof globalThis & { localStorage?: Storage }
	return scope.localStorage
}

function persistResult(groups: NetConnectionGroup[]): void {
	const storage = getStorage()
	if (!storage)
		throw new Error('localStorage is unavailable in extension runtime')

	storage.setItem(SIGNAL_EXPORT_GROUPS_KEY, JSON.stringify(groups))
	storage.setItem(SIGNAL_EXPORT_META_KEY, JSON.stringify({
		updatedAt: new Date().toISOString(),
		netCount: groups.length,
	}))
}

function normalizeLanguage(language: unknown): string {
	return typeof language === 'string' ? language.trim().toLowerCase() : ''
}

function resolveIFramePage(language: unknown): string {
	const normalized = normalizeLanguage(language)
	return normalized.startsWith('zh') ? '/iframe/index.html' : '/iframe/index.en.html'
}

async function resolveIFrameTitle(): Promise<string> {
	return t('iframe.signalConnections')
}

export async function showResultInIFrame(groups: NetConnectionGroup[]): Promise<void> {
	persistResult(groups)

	try {
		await eda.sys_IFrame.closeIFrame(SIGNAL_EXPORT_IFRAME_ID)
	}
	catch {
		// Ignore close errors when the iframe has not been opened yet.
	}

	const language = await eda.sys_I18n.getCurrentLanguage()
	await eda.sys_IFrame.openIFrame(resolveIFramePage(language), 1080, 760, SIGNAL_EXPORT_IFRAME_ID, {
		title: await resolveIFrameTitle(),
		maximizeButton: true,
		minimizeButton: true,
		minimizeStyle: 'collapsed',
	})
}
