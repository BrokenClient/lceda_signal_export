import en from '../../locales/en.json'
import zhHans from '../../locales/zh-Hans.json'

type LocaleMessages = Record<string, string>

const catalogs: Record<'en' | 'zh-Hans', LocaleMessages> = {
	en,
	'zh-Hans': zhHans,
}

function normalizeLanguage(language: unknown): 'en' | 'zh-Hans' {
	if (typeof language !== 'string')
		return 'en'

	return language.trim().toLowerCase().startsWith('zh') ? 'zh-Hans' : 'en'
}

function formatMessage(template: string, params: string[]): string {
	return template.replace(/\$\{(\d+)\}/g, (_, indexText) => {
		const index = Number(indexText) - 1
		return params[index] ?? ''
	})
}

export async function getCurrentLocale(): Promise<'en' | 'zh-Hans'> {
	return normalizeLanguage(await eda.sys_I18n.getCurrentLanguage())
}

export async function t(key: string, ...params: string[]): Promise<string> {
	const locale = await getCurrentLocale()
	const template = catalogs[locale][key] ?? catalogs.en[key] ?? catalogs['zh-Hans'][key] ?? key
	return formatMessage(template, params)
}
