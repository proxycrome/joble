import { UserModel } from '../user/user.model';

export interface UserSkill {
  Id?: string;
  UserId?: string;
  Category?: string;
  Skill: string;
  CreatedOn?: string;
  UpdatedOn?: string;
  User?: UserModel | null;
  CategoryId: number;
}
