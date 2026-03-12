/**
 * Type definitions for Coginiti node
 */

export type CoginitiResource = 'catalog' | 'execute' | 'user' | 'group';

export type CatalogOperation = 'listAssets' | 'getAsset' | 'createAsset' | 'createFolder' | 'updateAsset' | 'updateFolder' | 'deleteAsset' | 'deleteFolder';

export type ExecuteOperation = 'executeScript' | 'executeBlock' | 'executeSQL';

export type ScimOperation = 'create' | 'get' | 'list' | 'update' | 'delete';
