import Header from './Header';
import { useNavigate, useLocation } from "react-router-dom";

function UploadTransactions() {
    console.log("UploadTransactions - Rendering")

    const navigate = useNavigate();
    const location = useLocation();

    function handleFileUpload() {
        var xhr = new XMLHttpRequest();
        xhr.open("POST", process.env.REACT_APP_BACKEND_URL + '/transaction/upload/', false);
        const creds = btoa(location.state.username + ":" + location.state.password);
        xhr.setRequestHeader('Authorization', 'Basic ' + creds)
        const file = document.getElementById('id-transactions-file-upload').files[0];
        const reqFormData = new FormData();
        reqFormData.append("fileName", file.name);
        reqFormData.append("fileContent", file);
        xhr.send(reqFormData);
        navigate("/overall", {
            state: {
                username: location.state.username,
                password: location.state.password
            },
            replace: true
        })
    }

    return (
        <>
            <Header />
            <h1 className='display-2 mt-5' style={{textAlign: 'center'}}>Welcome to FinStat</h1>
            <h2 className='display-6' style={{textAlign: 'center'}}>Start with uploading a file with transactions using the form below</h2>
            <div className='input-group w-25 mx-auto mt-5'>
                <input
                    type='file'
                    onChange={handleFileUpload}
                    id='id-transactions-file-upload'
                    accept=".xlsx,.csv"
                    required
                    className='form-control'
                />
                <label className='input-group-text bg-primary text-white' for='id-transactions-file-upload'>Upload</label>
            </div>
        </>
    )
}

export default UploadTransactions;