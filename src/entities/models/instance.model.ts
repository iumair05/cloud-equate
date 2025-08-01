export interface InstanceModel {
  code: string;
  memory: number;
  vcpu: number;
  isCertified: boolean;
}

export interface InstanceResponseModel {
  primary: InstanceModel;
  backup?: InstanceModel;
}
