// The TitanEd header and left navigation, from the npm package titaned-frontend-library (QA-15).
// The tutor indigo plugin adds the published package to the site as a workspace package
// (`mfe-dockerfile-pre-npm-install-site` patch); it is not in package.json because its
// @edx/frontend-platform 8.x peer range makes `npm install` of the frontend-base site fail.
//
// The published types mark props as required that the header does not need (menuAlignment,
// menuList, loginSignupButtons; no TitanEd MFE passes them), so the parts used here get the
// types below, which describe what this app passes.
import { ComponentType, ReactNode } from 'react';
import * as library from 'titaned-frontend-library';

export interface MainHeaderProps {
  logoUrl?: string,
  authenticatedUser?: { username?: string, avatar?: string, administrator?: boolean } | null,
  userMenuItems?: { href: string, title: string }[],
  onLanguageChange?: (code: string) => void,
  headerButtons?: Record<string, boolean>,
  languageSelectorList?: { code: string, name: string }[],
}

export interface SidebarProps {
  buttons: { label: string, path: string, icon?: ReactNode }[],
  onNavigate: (path: string) => void,
  presentPath?: string,
}

export const MainHeader = library.MainHeader as unknown as ComponentType<MainHeaderProps>;
export const Sidebar = library.Sidebar as unknown as ComponentType<SidebarProps>;
export const SidebarProvider = library.SidebarProvider as unknown as ComponentType<{ children: ReactNode }>;
