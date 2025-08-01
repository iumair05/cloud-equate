// Add this new file to define all the types

export interface Step1FormData {
    serviceName: string;
    slaEligibility: string;
    systemTiers: string[]
  }
  
  export interface Step2FormData {
    id: string; 
    catalogueId: string;
    usageTier?: string;
    databaseType: string;
    size: string;
  }
  
  interface ServerConfig {
    instanceCode: string;
    memory: string;
    operatingSystem: string;
    vcpu: string;
    storageCode: string;
    storageSpace: number;
    storageType: string;
  }
  
  interface CloudProviderConfig {
    appServer: ServerConfig;
    databaseServer: ServerConfig;
  }
  
  export interface Step3FormData {
    AWS: CloudProviderConfig;
    AZURE: CloudProviderConfig;
    GCP: CloudProviderConfig;
    appServerCount: number;
    catalogueSizeId: string;
    dbServerCount: number;
    dbServerSize: string;
    dbSize: string;
    name: string;
    appServer: string;
  }