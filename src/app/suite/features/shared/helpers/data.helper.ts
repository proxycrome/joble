import * as moment from 'moment';
export class DateHelper {

    dateDiff(firstDate: any, secondDate: any): any {
        if (firstDate && secondDate) {
            const seconds = Math.floor((+new Date(secondDate) - +new Date(firstDate)));
            if (seconds < 1000) // less than 30 seconds ago will show as 'Just now'
                return 'illegal';
            // const intervals: { [key: string]: number } = {
            //     'year': 31536000,
            //     'month': 2592000,
            //     'week': 604800,
            //     'day': 86400,
            //     'hour': 3600,
            //     'minute': 60,
            //     'second': 1
            // };
            // let counter;
            // for (const i in intervals) {
            //     counter = Math.floor(seconds / intervals[i]);
            //     console.log(counter, 'counter');
                
            //     if (counter > 0)
            //         if (counter === 1) {
            //             return counter + ' ' + i + ''; // singular (1 day)
            //         } else {
            //             return counter + ' ' + i + 's'; // plural (2 days)
            //         }
            // }

            
            let month = {'mth': Math.floor(moment.duration(seconds).asMonths())} 
            let week = {'wk': Math.floor(moment.duration(seconds - (month.mth * 2592000000)).asWeeks())} 
            let day = {'day': Math.floor(moment.duration(seconds - (month.mth * 2592000000) - (week.wk * 604800000)).asDays())} 
            let hour = {'hr': Math.floor(moment.duration(seconds - (month.mth * 2592000000) - (week.wk * 604800000) - (day.day * 86400000) ).asHours())}
            let min = {'min': moment.duration(seconds - (month.mth * 2592000000) - (week.wk * 604800000) - (day.day * 86400000) - hour.hr * 3600000).asMinutes()}    

            let arr = [month, week, day, hour, min]
            
            let date: any = []
        
            for (let i = 0; i < arr.length; i++) {
              Object.entries(arr[i]).map((v: any) =>{
                if(v[1] >= 1){
                  date.push(v[1] > 1 ? Math.floor(v[1]) + ' ' + v[0] + 's': Math.floor(v[1]) + ' ' + v[0])
                }        
              })
            }            

            return date.join(' ');
        }
        return 'invalid';
    }

    updateTimeOfDate(date: Date, timestamp: number) {
        let thisDate = new Date(date);
        return new Date(thisDate.setTime(timestamp));
    }
}
