const http = require('http');  //this is used to create a web server
const fileSystem = require('fs'); //this is used to read files
const formReader = require('querystring'); //this reads the data that was submitted on the form

function checkNamevalid(name){
    if(name ===''){
        return false;       //checks if name is an empty string
    }
    if(/^\d+$/.test(name)){
        return false;        //checks if the name contains only digits if it does then it is invalid
    }
    return true;  //this works like an else and will return true if all the conditions are false
}

function checkPasswordifValid(pw){
    if(pw.length<10 ){
        return false;              
    }
    if(/[a-zA-Z]/.test(pw)=== false){
        return false;              //checks if the password has any letters , this includes uppercase and lowercase using regex
    }
    if(/[0-9]/.test(pw)=== false){
        return false;
    }
    return true;

}

function checkIdifValid(IDnumber){
    if(/\./.test(IDnumber)){
        return false;      //checks if it does not contain dots
    }
    if(/[^0-9\- ]/.test(IDnumber)){
        return false;
    }
    var idWithoutDashes = IDnumber.replace(/[\- ]/g,'');  //removes the dashes and spaces in order to be able to count 12 digits exactly
    if(/^\d{12}$/.test(idWithoutDashes)=== false){
        return false;
    }
    return true;
}

function replacePassword(pw){
    return pw.replace(/./g,'*');
}


var server = http.createServer(function(req,res){       // opens the server

    if(req.method === 'GET'){                          
    
        fileSystem.readFile('protectaccess.html','utf8',function(err,htmlContent){    
            res.writeHead(200,{'Content-Type':'text/html'});
            res.end(htmlContent);
        });                                             

    }                                                   
    
    else if(req.method === 'POST'){                     

        var formDataFromUser = '';

        req.on('data',function(databitsfromUser){       
            formDataFromUser = formDataFromUser + databitsfromUser;
        });                                             

        req.on('end',function(){                       

            var formfieldData = formReader.parse(formDataFromUser);
            var name = formfieldData.name.trim();
            var pw = formfieldData.pw;
            var IDnumber = formfieldData.IDnumber.trim();

            var nameValid = checkNamevalid(name);
            var passwordValid = checkPasswordifValid(pw);
            var Idvalid = checkIdifValid(IDnumber);

            var allValid = false;
            if(nameValid === true && passwordValid === true && Idvalid === true){
                allValid = true;
            }

            var outPutMessage = '';
            var color = '';
            if(allValid === true){
                outPutMessage = "Successful!";
                color = 'green';
            }
            else{
                outPutMessage = 'Accesss Denied,Invalid data';
                color = 'red';
            }

            var hiddenPassword = replacePassword(pw);
            var idNoDashes = IDnumber.replace(/[\- ]/g, '');
            var details = name + ',' + hiddenPassword + ', ' + idNoDashes;
            var outPut = outPutMessage + '|' + details + '\n';

            fileSystem.appendFile('accessresults.txt',outPut,function(err){   

                fileSystem.readFile('accessresults.txt','utf8',function(err,fileContent){   // this opens the readFile

                    var responsePage = 
                        '<html><body>' + 
                        '<h1 style="color:' + color + '">' + outPutMessage + '</h1>' +
                        '<p>' + details + '</p>' +
                        '<h3>All results so far :</h3>' +
                        '<pre>' + fileContent + '</pre>' +
                        '<a href="/">Go back to form </a>' +
                        '</body></html>';

                    res.writeHead(200,{'Content-Type':'text/html'});
                    res.end(responsePage);

                });                                         

            });                                             

        });                                              

    }                                                     

});                                                         

server.listen(8080, function() {
    console.log('Server is running. Go to http://localhost:8080');
});