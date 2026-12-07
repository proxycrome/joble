import { CommonModule } from '@angular/common';
import { Component, Inject, type OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import * as TeamActions from '@store/team.store';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { getRandomColor } from 'src/app/suite/features/shared/helpers/functions.helpers';
import { Subject } from 'rxjs';
import { environment } from 'src/environments/environments';

interface Teams {
    id: string,
    name: string,
    selected: boolean,
    avatarText: string,
    numberofMembers: number;
}

@Component({
    selector: 'app-choose-team',
    templateUrl: './choose-team.component.html',
    styleUrls: ['./choose-team.component.scss'],
})
export class ChooseTeamComponent implements OnInit {
    iconBaseUrl: string = environment.assetsIconsBaseUrl;
    private unsubscribe$: Subject<void> = new Subject();
    
    teams: any = [];
    allTeams: any = [];
    listLoading: boolean = true;
    colors: string[] = [];

    constructor(
        private dialogref: MatDialogRef<ChooseTeamComponent>,
        private store$: Store,
        private actions$: Actions,
        @Inject(MAT_DIALOG_DATA) private userlist: any = []
    ) {
        this.store$.dispatch(TeamActions.fetchTeams({page: 1, pageSize: 10}));
    }

    ngOnInit(): void {
        this.actions$.pipe(ofType(TeamActions.fetchTeamsSuccess))
            .subscribe(({ result }) => {
                if (result.length) {
                    let res = Object.assign([], result)
                    let allteams = res.map(
                        (team: any) =>
                        ({
                            ...team,
                            id: team.Team.Id,
                            name: `${team.Team.Name}`,
                            selected: this.userlist.find((el: any) => team.id == el.id) ? true : false,
                            avatarText: `${team.Team.Name.split(' ')[0].slice(0, 1)}${team.Team.Name.split(' ')[1] ? team.Team.Name.split(' ')[1]?.slice(0, 1) : ''}`,
                            numberofMembers: team.Members.length || 0,
                        } as Teams)
                    )

                    this.teams = allteams
                    this.allTeams = allteams
                    this.listLoading = false,
                        this.colors = getRandomColor(this.allTeams.length)
                }
            });
    }

    select(user: any) {
        user.selected = !user.selected
    }

    save() {
        let list: Teams[] = []
        this.teams.filter((e: any) => e.selected ? list.push(e) : null)
        this.dialogref.close(list)
    }

    close() {
        this.dialogref.close()
    }

    searchUser(search: string) {
        this.teams = this.allTeams
        if (search) {
            this.teams = this.teams.filter((el: any) => el.Team.Name.toLowerCase().includes(search.toLowerCase()))
            return
        }
    }

}
