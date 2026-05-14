"use client"

import { DataTable } from "@/components/data-table";
import { buildColumns } from "@/components/project/columns";
import { useUserId } from "@/hooks/use-user-id";
import { File, Project, Task, User } from "@prisma/client";


interface TaskProps extends Task{
    assignedTo : User;
    project : Project;
    attatchments : File[];
}

export const ProjectTable = ({tasks} : {tasks:TaskProps[]})=>{
    const userId = useUserId() ?? "";
    return <DataTable columns={buildColumns(userId)} data={tasks as any}/>
}
