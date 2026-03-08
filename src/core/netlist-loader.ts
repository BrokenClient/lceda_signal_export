export interface NetlistArtifact {
	type: ESYS_NetlistType
	file: File
	text: string
}

export async function loadNetlistArtifact(type: ESYS_NetlistType, fileName: string): Promise<NetlistArtifact | undefined> {
	const file = await eda.sch_ManufactureData.getNetlistFile(fileName, type)
	if (!file)
		return undefined

	return {
		type,
		file,
		text: await file.text(),
	}
}
