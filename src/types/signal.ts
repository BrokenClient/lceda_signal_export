export interface SelectedComponentPinDebug {
	primitiveId: string
	pinNumber: string
	pinName: string
	noConnected: boolean
}

export interface SelectedComponentDebug {
	primitiveId: string
	designator: string
	name: string
	componentType: string
	net?: string
	uniqueId?: string
	symbol?: {
		libraryUuid: string
		uuid: string
	}
	footprint?: {
		libraryUuid: string
		uuid: string
	}
	otherProperty?: Record<string, string | number | boolean>
	pins: SelectedComponentPinDebug[]
}

export interface NetMemberRef {
	designator: string
	pinNumber: string
}

export interface NetAttachment {
	type: 'pullup' | 'pulldown'
	value?: string
	terminal: string
	by: string
}

export interface ResolvedPinConnection {
	designator: string
	componentName: string
	pinNumber: string
	pinName: string
	netName: string
}

export interface NetConnectionGroup {
	netName: string
	members: ResolvedPinConnection[]
	attachments: NetAttachment[]
}
