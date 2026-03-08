function readMethod<T>(target: unknown, methodName: string): T | undefined {
	if (!target || typeof target !== 'object')
		return undefined

	const method = (target as Record<string, unknown>)[methodName]
	if (typeof method !== 'function')
		return undefined

	return (method as () => T).call(target)
}

function readField<T>(target: unknown, fieldNames: string[]): T | undefined {
	if (!target || typeof target !== 'object')
		return undefined

	for (const fieldName of fieldNames) {
		if (fieldName in (target as Record<string, unknown>))
			return (target as Record<string, T | undefined>)[fieldName]
	}

	return undefined
}

function readState<T>(target: unknown, methodName: string, fieldNames: string[]): T | undefined {
	return readMethod<T>(target, methodName) ?? readField<T>(target, fieldNames)
}

export function readPrimitiveType(target: unknown): string | undefined {
	return readState<string>(target, 'getState_PrimitiveType', ['primitiveType'])
}

export function readPrimitiveId(target: unknown): string | undefined {
	return readState<string>(target, 'getState_PrimitiveId', ['primitiveId'])
}

export function readComponentType(target: unknown): string | undefined {
	return readState<string>(target, 'getState_ComponentType', ['componentType'])
}

export function readDesignator(target: unknown): string | undefined {
	return readState<string>(target, 'getState_Designator', ['designator'])
}

export function readName(target: unknown): string | undefined {
	return readState<string>(target, 'getState_Name', ['name'])
}

export function readNet(target: unknown): string | undefined {
	return readState<string>(target, 'getState_Net', ['net'])
}

export function readUniqueId(target: unknown): string | undefined {
	return readState<string>(target, 'getState_UniqueId', ['uniqueId'])
}

export function readSymbol(target: unknown): { libraryUuid: string, uuid: string } | undefined {
	return readState<{ libraryUuid: string, uuid: string }>(target, 'getState_Symbol', ['symbol'])
}

export function readFootprint(target: unknown): { libraryUuid: string, uuid: string } | undefined {
	return readState<{ libraryUuid: string, uuid: string }>(target, 'getState_Footprint', ['footprint'])
}

export function readOtherProperty(target: unknown): Record<string, string | number | boolean> | undefined {
	return readState<Record<string, string | number | boolean>>(target, 'getState_OtherProperty', ['otherProperty'])
}

export function readPinNumber(target: unknown): string | undefined {
	return readState<string>(target, 'getState_PinNumber', ['pinNumber'])
}

export function readPinName(target: unknown): string | undefined {
	return readState<string>(target, 'getState_PinName', ['pinName'])
}

export function readNoConnected(target: unknown): boolean | undefined {
	return readState<boolean>(target, 'getState_NoConnected', ['noConnected'])
}
