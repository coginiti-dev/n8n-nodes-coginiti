import type { INodeProperties } from 'n8n-workflow';

export const catalogOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		required: true,
		displayOptions: {
			show: {
				resource: ['catalog'],
			},
		},
		options: [
			{
				name: 'Create Asset',
				value: 'createAsset',
				description: 'Create a new asset',
				action: 'Create asset',
			},
			{
				name: 'Create Folder',
				value: 'createFolder',
				description: 'Create a new folder',
				action: 'Create folder',
			},
			{
				name: 'Delete Asset',
				value: 'deleteAsset',
				description: 'Delete an existing asset',
				action: 'Delete asset',
			},
			{
				name: 'Delete Folder',
				value: 'deleteFolder',
				description: 'Delete an existing folder',
				action: 'Delete folder',
			},
			{
				name: 'Get Item by Path',
				value: 'getAsset',
				description: 'Get a single item by path',
				action: 'Get item by path',
			},
			{
				name: 'List Items',
				value: 'listAssets',
				description: 'List catalog items by given path',
				action: 'List catalog items',
			},
			{
				name: 'Update Asset',
				value: 'updateAsset',
				description: 'Update an existing asset',
				action: 'Update asset',
			},
			{
				name: 'Update Folder',
				value: 'updateFolder',
				description: 'Update an existing folder',
				action: 'Update folder',
			},
		],
		default: 'listAssets',
	},
];

export const catalogFields: INodeProperties[] = [
	{
		displayName: 'Path',
		name: 'catalogPath',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['getAsset', 'listAssets', 'deleteAsset', 'deleteFolder', 'updateAsset', 'updateFolder'],
			},
		},
		default: '',
		required: true,
		placeholder: 'e.g. @Personal/Reports/Sample Project',
		description: 'Path to the resource',
	},
	{
		displayName: 'Name',
		name: 'catalogItemNameMandatory',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['createAsset', 'createFolder'],
			},
		},
		default: '',
		required: true,
		placeholder: '',
		description: 'Name of the item (max 255 characters, cannot contain \'/\')',
	},
	{
		displayName: 'Name',
		name: 'catalogItemNameOptional',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['updateAsset', 'updateFolder'],
			},
		},
		default: '',
		// required: true,
		placeholder: '',
		description: 'Name of the item (max 255 characters, cannot contain \'/\')',
	},
	{
		displayName: 'Asset Content',
		name: 'catalogAssetContentMandatory',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['createAsset'],
			},
		},
		default: '',
		placeholder: '',
		required: true,
		description: 'Content of the asset',
	},
	{
		displayName: 'Asset Content',
		name: 'catalogAssetContentOptional',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['updateAsset'],
			},
		},
		default: '',
		// required: false, // Content is optional for updateAsset
		placeholder: '',
		description: 'Content of the asset',
	},
	{
		displayName: 'Folder Type',
		name: 'catalogFolderType',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['createFolder'],
			},
		},
		// required: false, // Optional
		default: '',
		placeholder: 'REGULAR',
		description: 'Folder type: REGULAR (default) or PROJECT',
	},
	{
		displayName: 'Parent Path',
		name: 'catalogParentPath',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['createAsset', 'createFolder'],
			},
		},
		default: '',
		required: true,
		placeholder: 'e.g.@Personal/Reports/Sample Project',
		description: 'Path to the parent folder. Must start with @Personal, @Shared, or @Project Hub.',
	},
	{
		displayName: 'Project Version',
		name: 'projectVersion',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['getAsset', 'listAssets'],
			},
		},
		default: '',
		placeholder: 'e.g. 2.0.0',
		description: 'For @Project Hub assets only. If not provided, the latest version will be used.',
	},
	{
		displayName: 'If-Match Header',
		name: 'catalogIfMatchHeader',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['catalog'],
				operation: ['deleteAsset', 'deleteFolder', 'updateAsset', 'updateFolder'],
			},
		},
		default: '',
		required: true,
		placeholder: '',
		description: 'ETag value from a previous GET request for the same item. Used for concurrency control to ensure you are updating/deleting the expected version.',
	},
];