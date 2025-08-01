import { ApplicationServerSize } from "entities/enums";
import { InstanceModel } from "./instance.model";

export interface IDBServer {
    id: number;
    sizingReport: any;
    primaryDBServerInstance: InstanceModel | null;
    dbserverInstance: any;
  }
  export interface IgcpServer {
    id: number;
    sizingReport: any;
    primaryDBServerInstance: InstanceModel | null;
    gcpserverInstance: any;
  }
  export interface IDBServerChange {
    id: number;
    key: string;
    value: any;
  }
  
  export interface IDBServerChang {
    id: number;
    landscapeId: string;
    label: string;
    key: string;
    value: any;
  }
  export interface IDBCopyApp {
    // id: number;
    landscapeId: string;
    label: string;
  }
  export interface IDBServerDelete {
    id: number;
    sizingReportId: any;
  }
  export interface ContainerReport {
    id: string;
    sid: string;
    memoryRequirement: number;
    // Add other properties as needed
  }
  export interface Option {
    label: string;
    value: string;
  }
  export interface IDBCopy {
    sid: string;
    tiername: string;
    // value: any;
  }
  export interface IDBCopySid {
    sid: string;
    tiername: string;
    id: string;
    // value: any;
  }
  
  export interface IDBDeleteCopy {
    sid: string;
    tiername: string;
    sizingReportId: any;
    // value: any;
  }
  export interface IDBDeleteApp {
    id: string;
    label: string;
    tiername: string;
    // sizingReportId: any;
    appindex: number;
    // value: any;
  }
  
  export interface IAppServer {
    id: number;
    sizingReport: any;
    applicationServerSize: ApplicationServerSize | undefined;
    primaryAppServerInstance: InstanceModel | null;
    backupAppServerInstance: InstanceModel | null;
    backupApplicationServerCount: string | number;
    applicationServerCount: string | number;
    appserverInstance: any;
    showLoading: boolean;
    sizingReportConfigId: any;
  }
  export interface IAppgcpServer {
    id: number;
    sizingReport: any;
    applicationServerSize: ApplicationServerSize | undefined;
    primaryAppServerInstance: InstanceModel | null;
    backupAppServerInstance: InstanceModel | null;
    backupApplicationServerCount: number;
    applicationServerCount: string | number;
    gcpappserverInstance: any;
    showLoading: boolean;
    sizingReportConfigId: any;
  }

  export interface AppReportErrors {
    [key: string]: {
        instanceError: boolean;
        backupInstanceError: boolean;
        countError: boolean;
        drCountError: boolean;
    };
}