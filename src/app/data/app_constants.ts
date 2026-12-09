import { MenuItem } from '../models/menu';

export const USER_ROLES = {
  AGENT: 'Agent',
  ADMIN_AGENT: 'AdminAgent',
  ADMIN: 'Admin'
};

export const MENU_INFO: MenuItem[] = [
    {
        "menuId": 1,
        "menuName": "ServiceCentral",
        "isActive": true,
        "enableForRoles": [USER_ROLES.AGENT],
        "icon" : "🗐",
        "isParent": true,
        "subMenus": [
            {
                "subMenuId": 101,
                "subMenuName": "RITM",
                "isActive": true,
                "enableForRoles": [USER_ROLES.AGENT],
                "route": "/ritm",
                "childSubMenus": []
            },
            {
                "subMenuId": 102,
                "subMenuName": "Incident",
                "isActive": true,
                "enableForRoles": [USER_ROLES.AGENT],
                "route": "/welcome",
                "childSubMenus": []
            },
            {
                "subMenuId": 103,
                "subMenuName": "My Tickets",
                "isActive": true,
                "enableForRoles": [USER_ROLES.AGENT],
                "route": "/my-tickets",
                "childSubMenus": []
            },
            {
                "subMenuId": 104,
                "subMenuName": "Group RITM",
                "isActive": true,
                "enableForRoles": [USER_ROLES.AGENT],
                "route": "/group-ritm",
                "childSubMenus": []
            }
        ]
    },
    {
        "menuId": 2,
        "menuName": "Settings",
        "isActive": true,
        "enableForRoles": ['abc'],
        "icon": "⚙️",
        "route": "/settings",
        "isParent": true,
        "subMenus": [
            {
                "subMenuId": 201,
                "subMenuName": "General",
                "isActive": true,
                "enableForRoles": ['abc'],
                "childSubMenus": [
                {
                    "subMenuId": 20101,
                    "subMenuName": "Organisation Setup",
                    "isActive": true,
                    "childSubMenus": [
                    {
                        "subMenuId": 2010101,
                        "subMenuName": "Define",
                        "isActive": true,
                        "enableForRoles": ['abc'],
                        "childSubMenus": [
                        {
                            "subMenuId": 201010101,
                            "subMenuName": "Company",
                            "isActive": true,
                            "enableForRoles": ['abc'],
                            "childSubMenus": [
                            {
                                "subMenuId": 20101010101,
                                "subMenuName": "Requestor",
                                "route": "/company/requestor",
                                "isActive": true,
                                "enableForRoles": ['abc'],
                                "childSubMenus": []
                            },
                            {
                                "subMenuId": 20101010102,
                                "subMenuName": "Service Provider",
                                "route": "/company/service-provider",
                                "isActive": true,
                                "enableForRoles": ['abc'],
                                "childSubMenus": []
                            },
                            {
                                "subMenuId": 20101010103,
                                "subMenuName": "BP Assignment",
                                "route": "/company/bp-assignment",
                                "isActive": true,
                                "enableForRoles": ['abc'],
                                "childSubMenus": []
                            }
                            ]
                        },
                        {
                            "subMenuId": 201010102,
                            "subMenuName": "Plant",
                            "route": "/plant",
                            "isActive": true,
                            "enableForRoles": ['abc'],
                            "childSubMenus": []
                        },
                        {
                            "subMenuId": 201010103,
                            "subMenuName": "Skills",
                            "route": "/skill",
                            "isActive": true,
                            "enableForRoles": ['abc'],
                            "childSubMenus": []
                        }
                        ]
                    }
                    ]
                },
                {
                    "subMenuId": 20102,
                    "subMenuName": "Master",
                    "isActive": true,
                    "enableForRoles": ['abc'],
                    "childSubMenus": [
                    {
                        "subMenuId": 2010201,
                        "subMenuName": "Agent",
                        "route": "/agent",
                        "isActive": true,
                        "enableForRoles": ['abc'],
                        "childSubMenus": []
                    },
                    {
                        "subMenuId": 2010202,
                        "subMenuName": "Calendar",
                        "isActive": true,
                        "enableForRoles": ['abc'],
                        "childSubMenus": [
                        {
                            "subMenuId": 201020201,
                            "subMenuName": "Define",
                            "isActive": true,
                            "enableForRoles": ['abc'],
                            "childSubMenus": [
                            {
                                "subMenuId": 20102020101,
                                "subMenuName": "Create Support Calendar",
                                "route": "/calendar/create-calendar",
                                "isActive": true,
                                "enableForRoles": ['abc'],
                                "childSubMenus": []
                            },
                            {
                                "subMenuId": 20102020102,
                                "subMenuName": "Create Requestor Calendar",
                                "route": "/calendar/create-calendar",
                                "isActive": true,
                                "enableForRoles": ['abc'],
                                "childSubMenus": []
                            },
                            {
                                "subMenuId": 20102020103,
                                "subMenuName": "List",
                                "route": "/calendar/list",
                                "isActive": true,
                                "enableForRoles": ['abc'],
                                "childSubMenus": []
                            }
                            ]
                        }
                        ]
                    },
                    {
                        "subMenuId": 2010203,
                        "subMenuName": "Priority",
                        "isActive": true,
                        route: "/priority",
                        "enableForRoles": ['abc'],
                        "childSubMenus": []
                    }
                    ]
                }
                ]
            },
            {
                "subMenuId": 202,
                "subMenuName": "Service Config",
                "isActive": true,
                "enableForRoles": ['abc'],
                "childSubMenus": [
                    {
                        "subMenuId": 20201,
                        "subMenuName": "Business Offering",
                        "route": "/business-offering",
                        "isActive": true,
                        "enableForRoles": ['abc'],
                        "childSubMenus": []
                    }
                ]
            },
            {
                "subMenuId": 203,
                "subMenuName": "Task",
                "isActive": true,
                "enableForRoles": ['abc'],
                "childSubMenus": [
                    {
                        "subMenuId": 20301,
                        "subMenuName": "Number Range",
                        "route": "/number-range",
                        "isActive": true,
                        "enableForRoles": ['abc'],
                        "childSubMenus": []
                    }
                ]
            },
            {
            "subMenuId": 204,
            "subMenuName": "Impact",
            "isActive": true,
            "enableForRoles": ['abc'], 
            "route": "/impact",  
            "childSubMenus": []
            }
        ]
    },
    {
        "menuId": 3,
        "menuName": "Settings",
        "isActive": true,
        "enableForRoles": [USER_ROLES.ADMIN_AGENT, USER_ROLES.ADMIN, USER_ROLES.AGENT],
        "icon": "⚙️",
        "isParent": true,
        "subMenus": [
            {
                "subMenuId": 301,
                "subMenuName": "Organization",
                "isActive": true,
                "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                "route": "/settings",
                "childSubMenus": [
                    {
                        "subMenuId": 30101,
                        "subMenuName": "Org Settings",
                        "isActive": true,
                        "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                        "route": "/settings",
                        "childSubMenus": []
                    },
                    {
                        "subMenuId": 30102,
                        "subMenuName": "Business Partner",
                        "isActive": true,
                        "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                        "route": "/business-partner",
                        "childSubMenus": []
                    },
                    {
                        "subMenuId": 30103,
                        "subMenuName": "Environment",
                        "isActive": true,
                        "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                        "route": "/system-audit",
                        "childSubMenus": []
                    }
                ]
            },
            {
                "subMenuId": 302,
                "subMenuName": "Template",
                "isActive": true,
                "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                "childSubMenus": [
                    {
                        "subMenuId": 30201,
                        "subMenuName": "Details Template",
                        "isActive": true,
                        "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                        "route": "/vairant",
                        "childSubMenus": []
                    }
                ]
            }
        ]
    },
    {
        "menuId": 4,
        "menuName": "Project Management",
        "isActive": true,
        "enableForRoles": [USER_ROLES.ADMIN_AGENT, USER_ROLES.ADMIN, USER_ROLES.AGENT],
        "icon": "🗂",
        "isParent": true,
        "subMenus": [
            {
                "subMenuId": 401,
                "subMenuName": "Project Builder",
                "isActive": true,
                "enableForRoles": [USER_ROLES.ADMIN_AGENT, USER_ROLES.ADMIN, USER_ROLES.AGENT],
                "route": "/project-builder",
                "childSubMenus": []
            },
            {
                "subMenuId": 402,
                "subMenuName": "Project Status",
                "isActive": true,
                "enableForRoles": [USER_ROLES.ADMIN_AGENT, USER_ROLES.ADMIN, USER_ROLES.AGENT],
                "route": "/project-status",
                "childSubMenus": []
            }
        ]
    }
];

export const SETTINGS_MENU_INFO: MenuItem[] = [
    {
        "menuId": 3,
        "menuName": "Settings",
        "isActive": true,
        "enableForRoles": [USER_ROLES.ADMIN_AGENT, USER_ROLES.ADMIN, USER_ROLES.AGENT],
        "icon": "⚙️",
        "isParent": true,
        "subMenus": [
            {
                "subMenuId": 301,
                "subMenuName": "Organization",
                "isActive": true,
                "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                "route": "/settings",
                "childSubMenus": [
                    {
                        "subMenuId": 30101,
                        "subMenuName": "Organization Settings",
                        "isActive": true,
                        "enableForRoles": [USER_ROLES.ADMIN, USER_ROLES.ADMIN_AGENT],
                        "route": "/settings",
                        "childSubMenus": []
                    }
                ]
            }
        ]
    }
];

export const APP_CONSTANTS = {
  APP_NAME: 'FlickzzDesk',
//   Local base url for backend API
//   API_BASE_URL: 'http://localhost:5000/flickzz-desk'
//   Railway internal base url for backend API
   API_BASE_URL: 'https://flickzz-desk-service-production.up.railway.app/flickzz-desk'
};

export const DAYS_OF_WEEK = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const TIMEZONES = ['UTC', 'EST', 'CST', 'MST', 'PST', 'GMT', 'CET', 'IST', 'JST', 'AEST'];
