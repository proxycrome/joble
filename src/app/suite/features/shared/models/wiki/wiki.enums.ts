export enum WikiAllAccessFilter {
  All = 'All',
}
export enum WikiMemberAccessStatus {
  Access = 'Access',
  NoAccess = 'NoAccess',
}

export type WikiAccessFilter = WikiAllAccessFilter | WikiMemberAccessStatus;

export enum WikiFileType {
  Unknown = 'Unknown',
  TrainingMaterial = 'TrainingMaterial',
  Attachment = 'Attachment',
}

export enum WikiFileStatus {
  Pending = 'Pending',
  Completed = 'Completed',
}

export enum WikiSidebar {
  RoleAccess = 'role-access',
  DepartmentAccess = 'department-access',
}
