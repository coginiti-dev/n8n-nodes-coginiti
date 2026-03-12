import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	IN8nHttpFullResponse,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

/**
 * Base API version path - centralized for easy upgrades
 * Change this one line to upgrade to v2: const API_BASE_VERSION = '/api/v2';
 */
const API_BASE_VERSION = '/api/v1';

/**
 * Make an authenticated API request to Coginiti
 * Automatically prepends API_BASE_VERSION to endpoint
 *
 * @param endpoint - Relative endpoint path (e.g., '/catalog/list/path' or '/exec/script')
 */
export async function coginitiApiRequest(
	this: IExecuteFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body?: IDataObject | string,
	qs?: IDataObject,
	option: IDataObject = {},
): Promise<IN8nHttpFullResponse> {
	const credentials = await this.getCredentials('coginitiApi');
	const hostname = credentials.hostname as string;
	const defaultHeaders = {
		'user-agent': 'n8n',
		Accept: 'application/json',
		'Content-Type': 'application/json',
	};

	const { headers: customHeaders, ...otherOptions } = option;

	const options: IHttpRequestOptions = {
		method,
		url: `${hostname}${API_BASE_VERSION}${endpoint}`,
		headers: {
			...defaultHeaders,
			...(customHeaders as IDataObject ?? {}),
		},
		qs,
		body,
		json: true,
		returnFullResponse: true,
		ignoreHttpStatusErrors: true,
		...otherOptions,
	};

	let response;
	try {
		//console.log(`=== Request: ${JSON.stringify(options, null, '\t')}`);
		response = await this.helpers.httpRequestWithAuthentication.call(this, 'coginitiApi', options);
		//console.log(`=== Response: ${JSON.stringify(response, null, '\t')}`);
		if (response.statusCode >= 200 && response.statusCode < 300) {
			return response;
		}
	} catch (error) {
		throw new NodeOperationError(this.getNode(), error as Error);
	}

	const errorMessage = response.body?.detail || response.body?.message || response.statusMessage || 'Unknown error';
	throw new NodeApiError(this.getNode(), response as JsonObject, {
		message: errorMessage,
		httpCode: response.statusCode,
	});
}

/**
 * Parse JSON parameter safely
 */
export function getJsonParameter(
	context: IExecuteFunctions,
	name: string,
	itemIndex: number,
	fallback?: string,
): JsonObject {
	const value = getStringParameter(context, name, itemIndex, fallback);

	try {
		return JSON.parse(value);
	} catch (error) {
		throw new NodeOperationError(
			context.getNode(),
			`Invalid JSON in ${name}: ${(error as Error).message}`,
		);
	}
}

export function getStringParameter(
    context: IExecuteFunctions,
    name: string,
    itemIndex: number,
    fallback?: string,
): string {
	const value = fallback !== undefined
		? context.getNodeParameter(name, itemIndex, fallback)
		: context.getNodeParameter(name, itemIndex);

	if (typeof value !== 'string') {
		throw new NodeOperationError(
		context.getNode(),
		`Parameter "${name}" expected a string, got ${typeof value}`,
		{ itemIndex },
		);
	}
	return value;
}

/**
 * Encode a multi-segment path for safe URL interpolation.
 * Encodes each segment individually, preserving '/' as separator.
 * e.g. "@Personal/Reports/My Project" → "@Personal/Reports/My%20Project"
 */
export function encodePathSegments(path: string): string {
	return path.split('/').map(encodeURIComponent).join('/');
}

/**
 * Build query parameters for project version
 */
export function buildProjectVersionQuery(projectVersion: string): IDataObject {
	const query: IDataObject = {};
	if (projectVersion && projectVersion.length > 0) {
		query.project_version = projectVersion;
	}
	return query;
}

/**
 * Build SCIM list query parameters
 */
export function buildScimListQuery(
	count: number,
	startIndex: number,
	filter?: string,
): IDataObject {
	const query: IDataObject = {
		count: count.toString(),
		startIndex: startIndex.toString(),
	};

	if (filter) {
		query.filter = filter;
	}

	return query;
}
