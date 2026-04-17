const { exec } = require('child_process');
const data = [{cycle_length: 28}];
exec(`python ai/predict.py '${JSON.stringify(data)}'`, (err, stdout, stderr) => {
    console.log("OUT", stdout);
    console.error("ERR", stderr);
});
