import type { IDataObject, IExecuteFunctions, IN8nHttpFullResponse, INodeExecutionData } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { buildProjectVersionQuery, coginitiApiRequest, encodePathSegments, getStringParameter } from '../GenericFunctions';
import type { CatalogOperation } from '../types';

/**
 * Handle catalog operations
 * Extracts own parameters and returns ready INodeExecutionData
 */
export async function execute(
	this: IExecuteFunctions,
	_item: INodeExecutionData,
	itemIndex: number,
	operation: CatalogOperation,
): Promise<INodeExecutionData> {
	let response: IN8nHttpFullResponse;
	if (operation === 'listAssets') {
		const catalogPath = getStringParameter(this, 'catalogPath', itemIndex);
		const projectVersion = getStringParameter(this, 'projectVersion', itemIndex);
		response = await coginitiApiRequest.call(this, 
			'GET', 
			`/catalog/list/${encodePathSegments(catalogPath)}`, 
			undefined, 
			buildProjectVersionQuery(projectVersion)
		);
	} else if (operation === 'getAsset') {
		const catalogPath = getStringParameter(this, 'catalogPath', itemIndex);
		const projectVersion = getStringParameter(this, 'projectVersion', itemIndex);
		response = await coginitiApiRequest.call(this, 
			'GET', 
			`/catalog/by-path/${encodePathSegments(catalogPath)}`, 
			undefined, 
			buildProjectVersionQuery(projectVersion)
		);
		const responseData = (response.body as IDataObject) || {};
		responseData['ETag'] = response.headers['etag'] || '';
		return {
			json: responseData,
			pairedItem: { item: itemIndex },
		};
	} else if (operation === 'createAsset') {
		response = await coginitiApiRequest.call(this, 
			'POST', 
			'/catalog/assets', 
			{
				parent_path: getStringParameter(this, 'catalogParentPath', itemIndex),
				name: getStringParameter(this, 'catalogItemNameMandatory', itemIndex),
				content: getStringParameter(this, 'catalogAssetContentMandatory', itemIndex),
			}
		);
	} else if (operation === 'createFolder') {
		const folderType = getStringParameter(this, 'catalogFolderType', itemIndex);
		const body = {
			parent_path: getStringParameter(this, 'catalogParentPath', itemIndex),
			name: getStringParameter(this, 'catalogItemNameMandatory', itemIndex),
			folder_type: folderType
		} as IDataObject;
		if (folderType.length === 0) {
			delete body.folder_type; // Let API apply default
		}
		response = await coginitiApiRequest.call(this, 'POST', '/catalog/folders', body);
	} else if (operation === 'updateAsset') {
		const name = getStringParameter(this, 'catalogItemNameOptional', itemIndex);
		const content = getStringParameter(this, 'catalogAssetContentOptional', itemIndex);
		const body = {
			name: name,
			content: content
		} as IDataObject;
		if (name.length === 0) {
			delete body.name;
		}
		if (content.length === 0) {
			delete body.content;
		}
		const catalogPath = getStringParameter(this, 'catalogPath', itemIndex);
		response = await coginitiApiRequest.call(this, 'PUT', `/catalog/assets/${encodePathSegments(catalogPath)}`, body, undefined, 
			{
				headers: {
					'If-Match': `${getStringParameter(this, 'catalogIfMatchHeader', itemIndex)}`,
				}
			}
		);
	} else if (operation === 'updateFolder') {
		const name = getStringParameter(this, 'catalogItemNameOptional', itemIndex);
		const body = {
			name: name
		} as IDataObject;
		if (name.length === 0) {
			delete body.name;
		}
		const catalogPath = getStringParameter(this, 'catalogPath', itemIndex);
		response = await coginitiApiRequest.call(this, 'PUT', `/catalog/folders/${encodePathSegments(catalogPath)}`, body, undefined, 
			{
				headers: {
					'If-Match': `${getStringParameter(this, 'catalogIfMatchHeader', itemIndex)}`,
				}
			}
		);
	} else if (operation === 'deleteAsset') {
		const catalogPath = getStringParameter(this, 'catalogPath', itemIndex);
		response = await coginitiApiRequest.call(this, 'DELETE', `/catalog/assets/${encodePathSegments(catalogPath)}`, undefined, undefined, 
			{
				headers: {
					'If-Match': `${getStringParameter(this, 'catalogIfMatchHeader', itemIndex)}`,
				}
			}
		);
	} else if (operation === 'deleteFolder') {	
		const catalogPath = getStringParameter(this, 'catalogPath', itemIndex);
		response = await coginitiApiRequest.call(this, 'DELETE', `/catalog/folders/${encodePathSegments(catalogPath)}`, undefined, undefined, 
			{
				headers: {
					'If-Match': `${getStringParameter(this, 'catalogIfMatchHeader', itemIndex)}`,
				}
			}
		);
	} else {
		throw new NodeOperationError(this.getNode(), `Unsupported operation "${operation}"`, { itemIndex: itemIndex });
	}

	// Return ready INodeExecutionData
	const responseData = (response.body as IDataObject) || { statusCode: response.statusCode, statusMessage: response.statusMessage };
	return {
		json: responseData,
		pairedItem: { item: itemIndex },
	};
}
