// NGRX
import { createSelector } from '@ngrx/store';
import {
  getTeamMemberState,
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
} from './team-member.reducer';
import { ChatUser } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { TeamMemberProfile } from 'src/app/suite/features/shared/models/chat/chat-team-members.model';
import { TeamMemberModel } from 'src/app/suite/features/shared/models/team/team-member.model';

export const selectLoadingStatus = createSelector(
  getTeamMemberState,
  (teamMemberState) => teamMemberState.isLoading
);

export const isTeamMembersLoaded = createSelector(
  getTeamMemberState,
  (teamMemberState) => teamMemberState.isDataLoaded
);

export const selectError = createSelector(
  getTeamMemberState,
  (teamMemberState) => teamMemberState.hasError
);

export const selectTeamMemberById = (id: string) =>
  createSelector(
    getTeamMemberState,
    (teamMemberState) => teamMemberState.entities[id]
  );

export const selectLatestTeamMember = createSelector(
  getTeamMemberState,
  (teamMemberState) => teamMemberState.entities[teamMemberState.ids[0]]
);

export const selectTotalCount = createSelector(
  getTeamMemberState,
  (teamMemberState) => teamMemberState.totalCount
);

export const selectTeamMembersById = (ids: string[]) =>
  createSelector(getTeamMemberState, (teamMemberState) =>
    ids.map((id) => teamMemberState.entities[id])
  );

export const selectTeamMemberIds = createSelector(
  getTeamMemberState,
  selectIds
);

export const selectTeamMemberEntities = createSelector(
  getTeamMemberState,
  selectEntities
);

export const selectAllTeamMembers = createSelector(
  getTeamMemberState,
  selectAll
);

export const selectTeamMemberTotal = createSelector(
  getTeamMemberState,
  selectTotal
);

export const selectTeamMembersInChat = (
  users: ChatUser[],
  exclude: { jobProUserId: string }[]
) =>
  createSelector(getTeamMemberState, (state) => {
    users = users.filter(
      (user) => !exclude.find((d) => user?.jobProUserId === d?.jobProUserId)
    );

    return users
      .map((d) => {
        const user = state.entities[d.jobProUserId];
        if (user) {
          const firstname = user.FirstName ?? '';
          const lastname = user.LastName ?? '';
          const username =
            firstname && lastname ? `${firstname} ${lastname}` : 'NA';
          return {
            bio: user.Bio,
            email: user.Email,
            id: user.Id,
            phone: user.PhoneNumber,
            profilePictureUrl: user.ProfilePictureUrl,
            role: user.RoleName,
            username,
            status: user.Status ?? d.status,
            designation: user.Designation,
          } as TeamMemberProfile;
        }
        return null;
      })
      .filter((d) => !!d) as TeamMemberProfile[];
  });

export const selectTeamMemberInChat = (user: ChatUser) =>
  createSelector(getTeamMemberState, (state) => {
    const member = state.entities[user.jobProUserId];
    if (!member) return;
    const firstname = member.FirstName ?? '';
    const lastname = member.LastName ?? '';
    const username = firstname && lastname ? `${firstname} ${lastname}` : 'NA';
    return {
      bio: member.Bio,
      email: member.Email,
      id: member.Id,
      phone: member.PhoneNumber,
      profilePictureUrl: member.ProfilePictureUrl,
      role: member.RoleName,
      username,
      status: member.Status ?? user.status,
    } as TeamMemberProfile;
  });

export const selectTeamMembersByEmail = (emails: string[]) =>
  createSelector(selectAllTeamMembers, (members) => {
    return emails
      .map((email) => members.find((d) => d.Email === email))
      .filter((d) => !!d)
      .map((user: any) => {
        const firstname = user.FirstName ?? '';
        const lastname = user.LastName ?? '';
        const username =
          firstname && lastname ? `${firstname} ${lastname}` : 'NA';

        return {
          bio: user.Bio,
          email: user.Email,
          id: user.Id,
          phone: user.PhoneNumber,
          profilePictureUrl: user.ProfilePictureUrl,
          role: user.RoleName,
          username,
          status: user.Status,
        } as TeamMemberProfile;
      });
  });

export const selectAllTeamMembersByName = (name: string) =>
  createSelector(selectAllTeamMembers, (members) => {
    return members.filter((d) =>
      `${d.FirstName ?? ''} ${d.LastName ?? ''}`
        .trim()
        .toLowerCase()
        .includes(name.toLowerCase())
    );
  });

export const selectAllTeamMembersByEmails = (emails: string[]) =>
  createSelector(selectAllTeamMembers, (members) => {
    emails = emails.map((d) => d.toLowerCase());
    return members.filter((d) =>
      emails.includes(`${d.Email ?? ''}`.trim().toLowerCase())
    );
  });

export const selectTeamMemberByEmail = (email: string) =>
  createSelector(selectAllTeamMembers, (members) => {
    return members.find((d) => d.Email === email);
  });
