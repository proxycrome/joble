import { IPackageMenu, RightSidebarMenu } from "./menu.interface";

export class Menu {
  items: IPackageMenu[] = [
    {
      name: "Dashboard",
      icon: "dashboard.svg",
      activeicon: "dashboard-white.svg",
      route: "/suite/pkg/project/company-dashboard",
      alias: "Dashboard",
      hasChildren: false,
      children: []
    },
    {
      name: "JobCalendar",
      icon: "calendar.svg",
      activeicon: "calendar-white.svg",
      route: "/suite/pkg/calendar",
      alias: "Job Calendar",
      hasChildren: false,
      children: [
        {
          name: "Dashboard",
          route: "/suite/pkg/calendar",
          hasChildren: false,
          children: [],
        },
        {
          name: 'Calendar',
          route: '/suite/pkg/calendar',
          query: { activeTab: 'calender' },
          hasChildren: false,
          children: [],
        },
        {
          name: 'External Bookings',
          route: '/suite/pkg/calendar/external-meeting',
          hasChildren: false,
          children: [],
        },
        {
          name: "Team Calendar",
          route: "/suite/pkg/calendar/team-calendar",
          hasChildren: false,
          children: [],
        },
        {
          name: "Schedules",
          route: "/suite/pkg/calendar/schedule",
          hasChildren: false,
          children: [],
        },
      ],
    },
    {
      name: "JobChat",
      icon: "msg.svg",
      activeicon: "msg-white.svg",
      route: "/suite/pkg/jobchat",
      hasChildren: false,
      children: [],
      alias: "",
    },
    {
      name: "JobTodo",
      icon: "todo.svg",
      activeicon: "todo-white.svg",
      route: "/suite/pkg/project/todo-dashboard",
      hasChildren: false,
      children: [],
      alias: "",
    },
    // {
    //   name: "JobProject",
    //   icon: "jobproject.svg",
    //   activeicon: "jobproject-white.svg",
    //   route: "/suite/pkg/project/project-dashboard",
    //   alias: "Project Management",
    //   hasChildren: false,
    //   children: [
    //   ],
    // },
    // {
    //   name: "JobTime",
    //   icon: "timer.svg",
    //   activeicon: "timer-white.svg",
    //   route: "/suite/pkg/project/timesheet/log",
    //   alias: "Job Timesheet",
    //   hasChildren: false,
    //   children: [
    //     {
    //       name: "Time Log",
    //       route: "/suite/pkg/project/timesheet/log",
    //       hasChildren: false,
    //       children: [],
    //     },
    //     {
    //       name: "Timesheet Dashboard",
    //       route: "/suite/pkg/project/timesheet/dashboard",
    //       hasChildren: false,
    //       children: [],
    //       role: 'all'
    //     },
    //   ],
    // },
    // {
    //   name: "Add New Entry",
    //   route: "/suite/pkg/project/timesheet/log/add",
    //   hasChildren: false,
    //   children: [],
    // },
    // {
    //   name: 'JobTime',
    //   icon: 'document.png',
    //   activeicon: 'document.png',
    //   route: '/suite/pkg/project/timesheet/log',
    //   alias: '',
    //   hasChildren: false,
    //   children: [],
    // },

    // {
    //   name: "JobChat",
    //   icon: "messages-2.png",
    //   activeicon: "messages-2.png",
    //   route: "/suite/pkg/chat/dashboard",
    //   hasChildren: false,
    //   children: [],
    //   alias: "",
    // },
    // {
    //   name: "JobLog",
    //   icon: "log.svg",
    //   activeicon: "log-white.svg",
    //   route: "/suite/pkg/log",
    //   hasChildren: false,
    //   children: [],
    //   alias: "Job Logs",
    // },
    // {
    //   name: 'Notifications',
    //   icon: 'notification.png',
    //   activeicon: 'notification.png',
    //   route: '/suite/pkg/notification',
    //   hasChildren: false,
    //   children: [],
    //   alias: 'Notifications',
    // },
    // {
    //     name: 'JobForm',
    //     icon: 'document.png',
    //     route: '',
    //     alias: '',
    //     hasChildren: false,
    //     children: [],
    // },
    // {
    //     name: 'JobFiles',
    //     icon: 'folder-2.png',
    //     route: '',
    //     hasChildren: true,
    //     children: [],
    //     alias: 'Job Files',
    // },
    // {
    //     name: 'JobApprove',
    //     icon: 'chart-success.png',
    //     route: '',
    //     hasChildren: false,
    //     children: [],
    //     alias: '',
    // },
  ];

  crm: IPackageMenu[] = [
    {
      name: "JobSales",
      icon: "grid-3.png",
      activeicon: "lock.png",
      route: "",
      alias: "Sales",
      hasChildren: true,
      children: [
        {
          name: "Dashboard",
          route: "/suite/pkg/jobcrm",
          hasChildren: false,
          children: [],
        },
        {
          name: "Leads",
          route: "/suite/pkg/jobcrm/leads",
          hasChildren: false,
          children: [],
        },
        {
          name: "Deals",
          route: "/suite/pkg/jobcrm/deals",
          hasChildren: false,
          children: [],
        },
        {
          name: "KPI's",
          route: "/suite/pkg/jobcrm/kpi-dashboard",
          hasChildren: false,
          children: [],
        },
        {
          name: "Contact",
          route: "/suite/pkg/jobcrm/contacts",
          hasChildren: false,
          children: [],
        },
        {
          name: "Companies",
          route: "/suite/pkg/jobcrm/companies",
          hasChildren: false,
          children: [],
        },
        // {
        //   name: 'Events',
        //   route: '/suite/pkg/jobcrm/events',
        //   hasChildren: false,
        //   children: [],
        // },
        {
          name: "Todos",
          route: "/suite/pkg/jobcrm/todos",
          hasChildren: false,
          children: [],
        },
        {
          name: "Business Card",
          route: "/suite/pkg/jobcrm/business-card",
          hasChildren: false,
          children: [],
        },
        // {
        //   name: 'Setting',
        //   route: '/suite/pkg/jobcrm/settings',
        //   hasChildren: false,
        //   children: [],
        // },
      ],
    },
    {
      name: "Inbox",
      icon: "mail.png",
      activeicon: "mail-2.png",
      route: "",
      hasChildren: false,
      children: [],
      alias: "",
    },
    {
      name: "JobCampaign",
      icon: "campaign.png",
      activeicon: "campaign.png",
      route: "/suite/pkg/jobcrm/campaigns",
      alias: "",
      hasChildren: false,
      children: [],
    },
    {
      name: "JobChat",
      icon: "messages-2.png",
      activeicon: "messages-2.png",
      route: "/suite/packages/jobchat",
      hasChildren: false,
      children: [],
      alias: "",
    },
    {
      name: "JobCalendar",
      icon: "calendar.png",
      activeicon: "calendar.png",
      route: "",
      alias: "Job Calendar",
      hasChildren: true,
      children: [
        {
          name: "Dashboard",
          route: "/suite/pkg/calendar",
          hasChildren: false,
          children: [],
        },
        {
          name: "Calendar",
          route: "/suite/pkg/calendar?activeTab=calender",
          hasChildren: false,
          children: [],
        },
        {
          name: "Team Calendar",
          route: "/suite/pkg/calendar/team-calendar",
          hasChildren: false,
          children: [],
        },
        {
          name: "Schedules",
          route: "/suite/pkg/calendar?activeTab=schedule",
          hasChildren: false,
          children: [],
        },
        {
          name: "Triggers",
          route: "/suite/pkg/calendar",
          hasChildren: false,
          children: [],
        },
      ],
    },
  ];

  jobIdMenu: IPackageMenu[] = [
    {
      name: "JobGlass",
      icon: "status-up.png",
      activeicon: "status-up.png",
      route: "/suite/pkg/jobglass",
      alias: "Search Employee",
      hasChildren: false,
      children: [],
    },
    {
      name: "JobKYC",
      icon: "copy-success.svg",
      activeicon: "jobkyc.svg",
      route: "/suite/pkg/jobid/kyc",
      alias: "Verification Page",
      hasChildren: true,
      children: [
        {
          name: "Employee Verification",
          route: "/suite/pkg/jobid/kyc/employee",
          hasChildren: false,
          children: [],
        },
        {
          name: "Business Verification",
          route: "/suite/pkg/jobid/kyc/business",
          hasChildren: false,
          children: [],
        },
      ],
    },
    {
      name: "JobSign",
      icon: "status-up.png",
      activeicon: "status-up.png",
      route: "/suite/pkg/jobsign",
      alias: "Sign Employee",
      hasChildren: true,
      children: [
        {
          name: "Sign myself",
          route: "/suite/pkg/jobsign/sign-myself",
          hasChildren: false,
          children: [],
        },
        {
          name: "Request signature",
          route: "/suite/pkg/jobsign/request-signature",
          hasChildren: false,
          children: [],
        },
        {
          name: "Contracting",
          route: "/suite/pkg/jobsign/contracting",
          hasChildren: false,
          children: [],
        },
      ],
    },
    {
      name: "JobFile",
      icon: "status-up.png",
      activeicon: "status-up.png",
      route: "/suite/pkg/jobfile",
      alias: "Manage Employee Files",
      hasChildren: true,
      children: [],
    },
    {
      name: "Email",
      icon: "status-up.png",
      activeicon: "status-up.png",
      route: "/suite/pkg/email",
      alias: "Emailing system",
      hasChildren: true,
      children: [
        {
          name: "Inbox",
          route: "/suite/pkg/email/inbox",
          hasChildren: false,
          children: [],
        },
        {
          name: "Outbox",
          route: "/suite/pkg/email/outbox",
          hasChildren: false,
          children: [],
        },
        {
          name: "Sent",
          route: "/suite/pkg/email/sent",
          hasChildren: false,
          children: [],
        },
        {
          name: "Spam",
          route: "/suite/pkg/email/spam",
          hasChildren: false,
          children: [],
        },
      ],
    },
  ];

  jobPaysMenu: IPackageMenu[] = [
    {
      name: "Onboarding employees",
      activeicon: "status-up.png",
      icon: "status-up.png",
      route: "",
      hasChildren: true,
      children: [
        {
          name: "Dashboard",
          route: "/suite/pkg/jobpays",
          hasChildren: false,
          children: [],
        },
        {
          name: "Employees",
          route: "/suite/pkg/jobpays/employees",
          hasChildren: false,
          children: [],
        },
      ],
      alias: "",
    },
  ];

  settingsMenu: IPackageMenu = {
    name: "Settings",
    activeicon: "setting-2.png",
    icon: "setting-2-new.png",
    route: "/suite/pkg/project/settings",
    hasChildren: false,
    children: [],
    alias: "",
  };

  jobIdSettings: IPackageMenu = {
    name: "Settings",
    activeicon: "status-up.png",
    icon: "setting-2.png",
    route: "/suite/pkg/jobid/settings",
    hasChildren: false,
    children: [],
    alias: "",
  };

  // settingsMenu: IPackageMenu = {
  //   name: 'Settings',
  //   icon: 'setting-2.png',
  //   route: '',
  //   hasChildren: false,
  //   children: [],
  //   alias: '',
  // };
}

// JobPro and packages
// JobPay
// JobBank, JobESOP, JobID, JobBook, JobProject, JobSign and JobChat.
// JobCRM
// JobSales, JobProject, JobChat, JobID, JobEvent and JobCalendar
// JobID
// JobGlass (Widget), JobFile, JobReview, JobSign, JobChat and JobKYC.

// JobAccess
// JobID, JobChat, JobEvent and JobCalendar
// JobEMS
// JobBoard, JobRecruit, JobPeople, JobProject, JobReward, JobID, JobForm, JobFile, JobApprove, JobChat and JobCalendar
// Jobproject
// JobForm, JobFile, JobApprove, JobChat and JobCalendar

export class RightMenu {
  menuList: RightSidebarMenu[] = [
    {
      name: "Britney",
      icon: "right-sidenav-ai.png"
    },
    {
      name: "Calendar",
      icon: "right-sidenav-calendar.png"
    },
    {
      name: "Chat",
      icon: "right-sidenav-chat.png"
    },
  ]
}