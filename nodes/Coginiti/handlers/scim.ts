import type { IDataObject, IExecuteFunctions, IHttpRequestMethods, INodeExecutionData } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { buildScimListQuery, getJsonParameter, getStringParameter, coginitiApiRequest } from '../GenericFunctions';
import type { ScimOperation } from '../types';

/**
 * Handle SCIM operations (user and group management)
 * Extracts own parameters and returns ready INodeExecutionData
 */
export async function execute(
	this: IExecuteFunctions,
	_item: INodeExecutionData,
	itemIndex: number,
	operation: ScimOperation,
): Promise<INodeExecutionData> {
	// Extract resource parameter directly
	const resource = this.getNodeParameter('resource', itemIndex) as 'user' | 'group';

	let endpoint = ''; // No /api/v1 prefix - added by coginitiApiRequest

	// Determine base endpoint based on resource type
	switch (resource) {
		case 'user':
			endpoint = '/scim/v2/Users';
			break;
		case 'group':
			endpoint = '/scim/v2/Groups';
			break;
		default:
			throw new NodeOperationError(
				this.getNode(),
				`Unknown resource: ${resource}`,
				{ itemIndex: itemIndex },
			);
	}	

	let method: IHttpRequestMethods = 'GET';
	let body: IDataObject | undefined = undefined;
	const query: IDataObject = {};

	// Handle different operations - extract parameters here
	switch (operation) {
		case 'list':
			{
				const count = this.getNodeParameter('count', itemIndex, 50) as number;
				const startIndex = this.getNodeParameter('startIndex', itemIndex, 1) as number;
				const filter = getStringParameter(this, 'filter', itemIndex, '');

				Object.assign(query, buildScimListQuery(count, startIndex, filter));
				method = 'GET';
			}
			break;
		case 'create':
			body = getJsonParameter(this, 'resourceData', itemIndex);
			method = 'POST';
			break;
		case 'get':
		case 'update':
		case 'delete':
			{
				// Operations that require resourceId
				const resourceId = getStringParameter(this, 'resourceId', itemIndex);
				endpoint = `${endpoint}/${encodeURIComponent(resourceId)}`;
				switch (operation) {
					case 'get':
						method = 'GET';
						break;
					case 'update':
						body = getJsonParameter(this, 'resourceData', itemIndex);
						method = 'PUT';
						break;
					case 'delete':
						method = 'DELETE';
						break;
					default:
						throw new NodeOperationError(
							this.getNode(),
							`Unsupported operation: ${operation}`,
							{ itemIndex: itemIndex },
						);
				}
			}
			break;
		default:
			throw new NodeOperationError(
				this.getNode(),
				`Unsupported operation: ${operation}`,
				{ itemIndex: itemIndex },
			);
	}		

	// Make API request using centralized wrapper
	const response = await coginitiApiRequest.call(this, method, endpoint, body, query);

	// Return ready INodeExecutionData
	const responseData = (response.body as IDataObject) || { statusCode: response.statusCode, statusMessage: response.statusMessage };
	return {
		json: responseData,
		pairedItem: { item: itemIndex },
	};
}
