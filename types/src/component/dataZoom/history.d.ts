import * as zrUtil from 'zrender/lib/core/util.js';
import GlobalModel from '../../model/Global.js';
import DataZoomModel from './DataZoomModel.js';
import { DataZoomPayloadBatchItem } from './helper.js';
export declare type DataZoomStoreSnapshot = zrUtil.HashMap<DataZoomPayloadBatchItem, DataZoomModel['id']>;
export declare function push(ecModel: GlobalModel, newSnapshot: DataZoomStoreSnapshot): void;
export declare function pop(ecModel: GlobalModel): DataZoomStoreSnapshot;
export declare function clear(ecModel: GlobalModel): void;
export declare function count(ecModel: GlobalModel): number;
