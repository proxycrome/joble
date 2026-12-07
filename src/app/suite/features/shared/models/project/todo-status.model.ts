import { BaseModel } from "../base/base.model";
import { TodoModel } from "./todo.model";

export class TodoStatusModel {
    Id: string = "";
    Status : string = "";
    SprintId : string = "";
    todoIds : string[] = [];
    Sprint: any = null;
    todos : TodoModel[] = [];

    constructor() {}
}

export class createTodoStatusModel {
    Status : string = "";
    SprintId : string = "";
};
