import type {
	AssignmentCollectionValue,
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
} from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { getJsonParameter, coginitiApiRequest, getStringParameter } from '../GenericFunctions';
import type { ExecuteMode } from '../descriptions/ExecuteDescription';
import type { ExecuteOperation } from '../types';

/**
 * Convert manual mode assignmentCollection to object
 */
function convertAssignmentCollectionToObject(
	assignmentCollection: AssignmentCollectionValue,
): IDataObject {
	const result: IDataObject = {};

	// assignmentCollection structure: { assignments: [ { name, type, value } ] }
	for (const assignment of assignmentCollection?.assignments ?? []) {
		result[assignment.name] = assignment.value;
	}

	return result;
}

/**
 * Handle execute operations (executeScript, executeBlock)
 * Extracts own parameters and returns ready INodeExecutionData
 */
export async function execute(
	this: IExecuteFunctions,
	_item: INodeExecutionData,
	itemIndex: number,
	operation: ExecuteOperation,
): Promise<INodeExecutionData> {
	// Extract common parameters
	const connectionName = getStringParameter(this, 'connectionName', itemIndex);
	const projectVersion = getStringParameter(this, 'projectVersion', itemIndex, '');
	const responseFormat = getStringParameter(this, 'responseFormat', itemIndex, 'application/json');

	let endpoint = '';

	const requestBody: IDataObject = {
		connection: { name: connectionName },
	};

	if (projectVersion) {
		requestBody.project_version = projectVersion;
	}

	// Build request based on operation - extract parameters here
	if (operation === 'executeScript') {
		endpoint = `/exec/script`;
		requestBody.path = getStringParameter(this, 'executePath', itemIndex);

		// Handle parameters mode
		const modeParams = getStringParameter(this, 'modeParams', itemIndex, 'manual') as ExecuteMode;
		if (modeParams === 'manual') {
			const assignmentCollection = this.getNodeParameter(
				'paramsScriptManual',
				itemIndex,
				{},
			) as AssignmentCollectionValue;
			requestBody.params = convertAssignmentCollectionToObject(assignmentCollection);
		} else {
			requestBody.params = getJsonParameter(this, 'paramsScriptJson', itemIndex, '{}');
		}
	} else if (operation === 'executeBlock') {
		endpoint = `/exec/block`;
		requestBody.package = getStringParameter(this, 'package', itemIndex);
		requestBody.block_name = getStringParameter(this, 'blockName', itemIndex);

		// Handle parameters mode
		const modeParams = getStringParameter(this, 'modeParams', itemIndex, 'manual') as ExecuteMode;
		if (modeParams === 'manual') {
			const assignmentCollection = this.getNodeParameter(
				'paramsBlockManual',
				itemIndex,
				{},
			) as AssignmentCollectionValue;
			requestBody.params = convertAssignmentCollectionToObject(assignmentCollection);
		} else {
			requestBody.params = getJsonParameter(this, 'paramsBlockJson', itemIndex, '{}');
		}

		// Handle arguments mode
		const argsMode = getStringParameter(this, 'modeArguments', itemIndex, 'manual');
		if (argsMode === 'manual') {
			const assignmentCollection = this.getNodeParameter(
				'argumentsBlockManual',
				itemIndex,
				{},
			) as AssignmentCollectionValue;
			requestBody.args = convertAssignmentCollectionToObject(assignmentCollection);
		} else {
			requestBody.args = getJsonParameter(this, 'argumentsBlockJson', itemIndex, '{}');
		}
	} else if (operation === 'executeSQL') {
		endpoint = `/exec/sql`;
		requestBody.sql = getStringParameter(this, 'sqlQuery', itemIndex);

		// Handle parameters mode
		const modeParams = this.getNodeParameter('modeParams', itemIndex, 'manual') as ExecuteMode;
		if (modeParams === 'manual') {
			const assignmentCollection = this.getNodeParameter(
				'paramsSqlManual',
				itemIndex,
				{},
			) as AssignmentCollectionValue;
			requestBody.params = convertAssignmentCollectionToObject(assignmentCollection);
		} else {
			requestBody.params = getJsonParameter(this, 'paramsSqlJson', itemIndex, '{}');
		}

		const assignmentCollection_overridesSqlManual = this.getNodeParameter(
			'overridesSqlManual',
			itemIndex,
			{},
		) as AssignmentCollectionValue;
		(requestBody.connection as IDataObject).overrides = convertAssignmentCollectionToObject(assignmentCollection_overridesSqlManual);

	} else {
		throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, { itemIndex: itemIndex });
	}

	const isJsonOutput = responseFormat === 'application/json';

	// Prepare request options
	const requestOptions: IDataObject = {
		headers: {
			Accept: responseFormat,
		},
		json: isJsonOutput,
	};

	// For binary formats (CSV, Arrow), we need raw buffer data
	if (!isJsonOutput) {
		requestOptions.encoding = null; // Get binary data as Buffer
	}

	// Make API request using centralized wrapper
	const response = await coginitiApiRequest.call(
		this,
		'POST',
		endpoint,
		requestBody,
		undefined,
		requestOptions,
	);
	const responseBody = response.body;

	// Handle response based on format
	if (isJsonOutput) {
		// JSON format - return in json field
		let responseData: IDataObject;
		if (typeof responseBody === 'string') {
			responseData = { data: responseBody };
		} else {
			responseData = (responseBody as IDataObject) || {};
		}

		return {
			json: responseData,
			pairedItem: { item: itemIndex },
		};
	} else if (responseFormat === 'text/csv') {
		// CSV format - return as text in json field
		const csvText = Buffer.isBuffer(responseBody)
			? (responseBody as Buffer).toString('utf-8')
			: String(responseBody);

		return {
			json: { data: csvText },
			pairedItem: { item: itemIndex },
		};
	} else if (responseFormat === 'application/vnd.apache.arrow.stream') {
		// Binary formats (Arrow) - return in binary field
		const buffer = Buffer.isBuffer(responseBody) ? responseBody : Buffer.from(String(responseBody));

		const binaryData = await this.helpers.prepareBinaryData(
			buffer,
			undefined,
			responseFormat,
		);

		return {
			json: {},
			binary: {
				data: {
					fileExtension: 'arrow',
					...binaryData
				},
			},
			pairedItem: { item: itemIndex },
		};
	}

	throw new NodeOperationError(this.getNode(), `Unrecognized responseFormat: ${responseFormat}`, { itemIndex: itemIndex });
}
