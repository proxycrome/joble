export function getContentType(extension:string){
    if(extension == 'pdf'){
        var contentType = "application/pdf";
    }
    else if (extension == 'xls' || extension == 'csv'){
        var contentType = "application/vnd.ms-excel";
    }
    else if (extension == 'xlsx'){
        var contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
    }

    else if (extension == 'xlsm'){
        var contentType = "application/vnd.ms-excel.sheet.macroEnabled.12";
    }

    else if (extension == 'docx'){
        var contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    }

    else if (extension == 'doc' ){
        var contentType = "application/msword";
    }
    else if (extension == 'ppt' ){
        var contentType = "application/vnd.ms-powerpoint";
    }
    else if (extension == 'pptx' ){
        var contentType = "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    }
    else if (extension == 'zip' ){
        var contentType = "application/zip";
    }
    else{
        var contentType = "application/msword";
    }

    return contentType
}

export function getBase64Type(extension:string){
    if(extension == 'png'){
        var contentType = "data:image/png;base64,";
    }
    
    else if(extension == 'jpeg'){
        var contentType = "data:image/jpeg;base64,";
    }
    
    else if(extension == 'jpg'){
        var contentType = "data:image/jpeg;base64,";
    }
    else {
        var contentType = `data:${getContentType(extension)};base64,`;
    }

    return contentType
}