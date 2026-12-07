export interface IPackageMenu {
    name: string,
    icon: string,
    activeicon: string,
    route: string,
    alias: string,
    hasChildren: boolean,
    children: IPackageSubmenu[]
}

export interface IPackageSubmenu {
    name: string,
    route: string,
    query?: {},
    hasChildren: boolean,
    children: IPackageSubmenu[]
    role?: string,
}

export interface RightSidebarMenu {
    name: string;
    icon: string
}