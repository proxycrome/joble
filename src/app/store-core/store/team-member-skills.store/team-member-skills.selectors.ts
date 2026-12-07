// NGRX
import { createSelector } from '@ngrx/store';
import {
  getTeamMemberWithSkillsState,
  selectAll,
  selectEntities,
  selectIds,
  selectTotal,
} from './team-member-skills.reducer';
import { ChatUser } from 'src/app/suite/features/product-packages/features/chat/model/interfaces';
import { TeamMemberWithSkillsModel } from 'src/app/suite/features/shared/models/team/team-member.model';

export const selectLoadingStatus = createSelector(
  getTeamMemberWithSkillsState,
  (teamMembersWithSkillsState) => teamMembersWithSkillsState.isLoading
);

export const isTeamMembersLoaded = createSelector(
  getTeamMemberWithSkillsState,
  (teamMembersWithSkillsState) => teamMembersWithSkillsState.isDataLoaded
);

export const selectError = createSelector(
  getTeamMemberWithSkillsState,
  (teamMembersWithSkillsState) => teamMembersWithSkillsState.hasError
);

export const selectTeamMemberById = (id: string) =>
  createSelector(
    getTeamMemberWithSkillsState,
    (teamMembersWithSkillsState) => teamMembersWithSkillsState.entities[id]
  );

export const selectLatestTeamMember = createSelector(
  getTeamMemberWithSkillsState,
  (teamMembersWithSkillsState) => teamMembersWithSkillsState.entities[teamMembersWithSkillsState.ids[0]]
);

export const selectTotalCount = createSelector(
  getTeamMemberWithSkillsState,
  (teamMembersWithSkillsState) => teamMembersWithSkillsState.totalCount
);

export const selectTeamMembersById = (ids: string[]) =>
  createSelector(getTeamMemberWithSkillsState, (teamMembersWithSkillsState) =>
    ids.map((id) => teamMembersWithSkillsState.entities[id])
  );

export const selectTeamMembersWithSkillsIds = createSelector(
  getTeamMemberWithSkillsState,
  selectIds
);

export const selectTeamMembersWithSkillsEntities = createSelector(
  getTeamMemberWithSkillsState,
  selectEntities
);

export const selectAllTeamMembersWithSkills = createSelector(
  getTeamMemberWithSkillsState,
  selectAll
);

export const selectTeamMembersWithSkillsTotal = createSelector(
  getTeamMemberWithSkillsState,
  selectTotal
);

export const selectTeamMembersWithSkillsInChat = (
  users: ChatUser[],
  exclude: {jobProUserId: string}[]
) =>
  createSelector(getTeamMemberWithSkillsState, (state) => {
    users = users.filter(
      (user) => !exclude.find((d) => user?.jobProUserId === d?.jobProUserId)
    );
    return users
      .map((d) => {
        const user = state.entities[d.jobProUserId];
        if (user) {
          const firstname = user.user.first_name ?? '';
          const lastname = user.user.last_name ?? '';
          const username =
          firstname && lastname ? `${firstname} ${lastname}` : 'NA';
          return {
            firstname: user.user.first_name,
            lastname: user.user.last_name,
            email: user.email,
            id: user.auth_user_id,
            phone: user.phone,
            profilePictureUrl: user.picture,
            username,
            designation: user.profession,
            skills: user.skills,
          };
        }
        return null;
      })
      .filter((d) => !!d);
  });

// export const selectTeamMemberWithSkillsInChat = (user: ChatUser) =>
//   createSelector(getTeamMemberWithSkillsState, (state) => {
//     const member = state.entities[user.jobProUserId];
//     if (!member) return;
//     const firstname = member.FirstName ?? '';
//     const lastname = member.LastName ?? '';
//     const username = firstname && lastname ? `${firstname} ${lastname}` : 'NA';
//     return {
//       bio: member.Bio,
//       email: member.Email,
//       id: member.Id,
//       phone: member.PhoneNumber,
//       profilePictureUrl: member.ProfilePictureUrl,
//       role: member.RoleName,
//       username,
//       status: member.Status ?? user.status,
//     } as ChatTeamMember;
//   });

// export const selectTeamMembersWithSkillsByEmail = (emails: string[]) =>
//   createSelector(selectAllTeamMembersWithSkills, (members) => {
//     return emails
//       .map((email) => members.find((d) => d.email === email))
//       .filter((d) => !!d)
//       .map((user: any) => {
//         const firstname = user.FirstName ?? '';
//         const lastname = user.LastName ?? '';
//         const username =
//           firstname && lastname ? `${firstname} ${lastname}` : 'NA';

//         return {
//           bio: user.Bio,
//           email: user.Email,
//           id: user.Id,
//           phone: user.PhoneNumber,
//           profilePictureUrl: user.ProfilePictureUrl,
//           role: user.RoleName,
//           skills: user.Skills,
//           username,
//           status: user.Status,
//         } as ChatTeamMember;
//       });
//   });

// export const selectAllTeamMembersWithSkillsByName = (name: string) =>
//   createSelector(selectAllTeamMembersWithSkills, (members) => {
//     return members.filter((d) =>
//       `${d.FirstName ?? ''} ${d.LastName ?? ''}`
//         .trim()
//         .toLowerCase()
//         .includes(name.toLowerCase())
//     );
// });
