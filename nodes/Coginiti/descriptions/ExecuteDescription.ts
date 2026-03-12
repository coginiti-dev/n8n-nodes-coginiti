import type { INodeProperties } from 'n8n-workflow';
import * as executeArgumentsDescriptions from './ExecuteArgumentsDescription';
import * as executeParamsDescriptions from './ExecuteParamsDescription';

export type ExecuteMode = 'manual' | 'json';

export const executeOperations: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		required: true,
		displayOptions: {
			show: {
				resource: ['execute'],
			},
		},
		options: [
			{
				name: 'Execute Block',
				value: 'executeBlock',
				description: 'Execute a specific CoginitiScript block from a catalog asset',
				action: 'Execute block',
			},
			{
				name: 'Execute Script',
				value: 'executeScript',
				description: 'Execute a script from the catalog and get a single result set. If the script produces multiple result sets, only the first one is returned.',
				action: 'Execute script',
			},
			{
				name: 'Execute SQL',
				value: 'executeSQL',
				description: 'Execute a SQL query directly against a connection and get a single result set. This endpoint lets you run queries without first saving them as catalog assets.',
				action: 'Execute SQL',
			},
		],
		default: 'executeScript',
	},
];

export const executeFields: INodeProperties[] = [
	// ----------------------------------------
	// execute: executeScript
	// ----------------------------------------
	{
		displayName: 'Path',
		name: 'executePath',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeScript'],
			},
		},
		default: '',
		required: true,
		placeholder: '@Personal/Reports/performance',
		description: 'Absolute path to the catalog asset',
	},

	// ----------------------------------------
	// execute: executeBlock
	// ----------------------------------------
	{
		displayName: 'Package',
		name: 'package',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeBlock'],
			},
		},
		default: '',
		required: true,
		placeholder: '@Personal/My Projects/demo/customers',
		description: 'Absolute path to the CoginitiScript package',
	},
	{
		displayName: 'Block Name',
		name: 'blockName',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeBlock'],
			},
		},
		default: '',
		required: true,
		placeholder: 'CustomersWithEmailDomain',
		description: 'Name of the block to execute',
	},

	{
		displayName: 'Connection Name',
		name: 'connectionName',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['execute'],
			},
		},
		default: '',
		required: true,
		placeholder: 'My Connection',
		description: 'Name of the database connection',
	},
	{
		displayName: 'Connection Overrides',
		name: 'overridesSqlManual',
		type: 'assignmentCollection',
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeSQL'],
			},
		},
		default: {},
		hint: 'Override connection settings for this SQL execution, e.g. database, schema',
	},
	{
		displayName: 'SQL Query',
		name: 'sqlQuery',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeSQL'],
			},
		},
		default: '',
		required: true,
		placeholder: 'SELECT order_date, SUM(amount) FROM fact_orders GROUP BY order_date',
		description: 'SQL query to execute',
	},


	// ----------------------------------------
	// Arguments
	// ----------------------------------------
	{
		// ----------------------------------------
		// Arguments Mode Selector (only for executeBlock)
		// ----------------------------------------
		displayName: 'Arguments Mode',
		name: 'modeArguments',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeBlock'],
			},
		},
		options: [
			{
				name: 'Manual',
				value: 'manual',
				description: 'Add arguments one by one',
			},
			{
				name: 'JSON',
				value: 'json',
				description: 'Provide arguments as JSON object',
			},
		],
		default: 'manual',
		description: 'How to specify arguments',
	},
	...executeArgumentsDescriptions.blockJson,
	...executeArgumentsDescriptions.blockManual,

	// ----------------------------------------
	// Parameters
	// ----------------------------------------
	{
		// ----------------------------------------
		// Parameters Mode Selector
		// ----------------------------------------
		displayName: 'Parameters Mode',
		name: 'modeParams',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeScript', 'executeBlock', 'executeSQL'],
			},
		},
		options: [
			{
				name: 'Manual',
				value: 'manual',
				description: 'Add parameters one by one',
			},
			{
				name: 'JSON',
				value: 'json',
				description: 'Provide parameters as JSON object',
			},
		],
		default: 'manual',
		description: 'How to specify parameters',
	},
	...executeParamsDescriptions.blockJson,
	...executeParamsDescriptions.blockManual,
	...executeParamsDescriptions.scriptJson,
	...executeParamsDescriptions.scriptManual,
	...executeParamsDescriptions.sqlJson,
	...executeParamsDescriptions.sqlManual,


	// ----------------------------------------
	// Other fields
	// ----------------------------------------
	{
		displayName: 'Response Format',
		name: 'responseFormat',
		type: 'options',
		displayOptions: {
			show: {
				resource: ['execute'],
				operation: ['executeScript', 'executeBlock', 'executeSQL'],
			},
		},
		options: [
			{ name: 'JSON', value: 'application/json' },
			{ name: 'CSV', value: 'text/csv' },
			{ name: 'Apache Arrow', value: 'application/vnd.apache.arrow.stream' },
		],
		default: 'application/json',
		description: 'Format for the response data',
	},
	{
		displayName: 'Project Version',
		name: 'projectVersion',
		type: 'string',
		displayOptions: {
			show: {
				resource: ['execute'],
			},
		},
		default: '',
		placeholder: 'e.g. 2.0.0',
		description: 'For @Project Hub assets only. If not provided, the latest version will be used.',
	},
];
