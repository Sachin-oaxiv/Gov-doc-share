import React,{useState} from "react";
import { supabase } from "../supabaseClient";
import { useEffect } from "react";
import { useCallback } from "react";


const Upload = ()=>{
    const [file,setFile] = useState(null)
    const [message,setMessage] = useState('')
    const [files,setFiles] = useState([])
    const [userId,setUserId]= useState(null)

    useEffect(()=>{
        const getUser = async ()=>{
            const {data:{user}} = await supabase.auth.getUser()

            if(!user){
                setMessage("⚠️ Please log in to upload documents.");
                return
            }
            setUserId(user.id);
            
        }
        getUser();
    },[])
    

 const fetchFiles = useCallback(async ()=>{
            if(!userId) return;
            console.log("Current userId:", userId);
            const {data,error} = await supabase.storage
            .from('documents')
            .list(`${userId}/`,{
            limit: 100
        })
         if(error){
            console.log('Error fetching files',error)
            setFiles([])
        }else{
            const filteredFiles = data.filter(file => file.name !== '.emptyFolderPlaceholder')
            console.log('Fetched files',filteredFiles)
            setFiles(filteredFiles)
        }
        },[userId]);
useEffect(()=>{
    if(userId){    
    fetchFiles();
    }
    },[userId,fetchFiles])

const handleUpload = async () =>{

        if(!file || !userId){
            setMessage("⚠️ Please select a file & make sure you're logged in.")
            return
        }
        const filepath = `${userId}/${file.name}`;
        const {data,error} = await supabase.storage
        .from('documents')
        .upload(filepath,file)

        if(error){
            console.log("Upload error",error);
            setMessage("❌ Upload failed:", error);
        }else{
            console.log('Upload successfully',data);
            setMessage('✅ file uploaded successfully');
            setFile(null);
            await fetchFiles();

            
        }
        
    }
const getSignedUrl = async (fileName)=>{
    const {data,error} = await supabase.storage
    .from('documents')
    .createSignedUrl(`${userId}/${fileName}`,60)

    if(error){
        console.error('❌ Error generating signed URL',error)
        return null
    }
    return data.signedUrl;
}
const handlepreview = async (fileName)=>{
                    const url = await getSignedUrl(fileName);
                    if(url) window.open(url,'_blanck');  
}                

const handleDownload = async (fileName) =>{
    const {data,error} = await supabase.storage
    .from('documents')
    .download(`${userId}/${fileName}`);

    if(error){
        console.error("❌ Download error:",error.message)
        return;
    }

    const url = URL.createObjectURL(data);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a)
    a.click();
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    
}
const handleDelete = async (fileName)=>{
    const {error} = await supabase.storage
    .from('documents')
    .remove([`${userId}/${fileName}`])

    if(error){
        console.log('Delete error',error.message)
        setMessage("❌ Failed to delete file.")
    }
    else{
        console.log('File deleted successfully')
        setMessage("🗑️ File deleted successfully.")
        await fetchFiles();
    }
}
    return(
        
        <div style={{textAlign:"center",marginTop:"40px"}}>

            <h2>Upload your Document</h2>
            <input type="file" onChange={(e)=> setFile(e.target.files[0])} />
            <br /> <br />
            <button onClick={handleUpload}>Upload</button>
            <p>{message}</p>
            <h3>📁 Uploaded files</h3>
            <ul  style={{ listStyleType: "none", paddingLeft: 0 }}>
               {files.length > 0 ? (
                files.map((file)=>(
                    <li key={file.name}>
                        📄 {file.name} &nbsp;
                        <button
                        onClick={ () =>{handlepreview(file.name)}}
                        >
                             🔍 Preview
                        </button>
                     
                     &nbsp;|&nbsp;

                        <button
                        onClick={()=>{handleDownload(file.name)}}
                        >
                           ⬇️ Download
                        </button>
                    &nbsp;|&nbsp;
                    <button onClick={() => {handleDelete(file.name)}}>
                        🗑️ Delete
                    </button>
                    </li>
                ))
            ):(
                    <li>There is no file is found</li>
                
                )}
            </ul>

        </div>

    
    )
}
export default Upload;