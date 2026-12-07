import { CommonModule } from '@angular/common';
import { Component, type OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
    selector: 'app-tour-start',
    templateUrl: './tour-start.component.html',
    styleUrls: ['./tour-start.component.scss'],
})
export class TourStartComponent implements OnInit {

    constructor(
        private dialogref: MatDialogRef<TourStartComponent>
    ) {
        
    }

    ngOnInit(): void {

    }

    close(){
        this.dialogref.close()
    }

    tour(){
        this.dialogref.close('start')
    }
}
