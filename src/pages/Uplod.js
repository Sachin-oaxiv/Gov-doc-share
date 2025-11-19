import React,{useState} from "react";
import { supabase } from "../supabaseClient";
import { useEffect } from "react";
import { useCallback } from "react";
import { toast } from "react-toastify";
import "./upload.css";


const Upload = ()=>{
    const [loadingUpload, setLoadingUpload ] = useState(false)
    const [loadingFiles , setLoadingFiles] = useState(false)
    const [file,setFile] = useState(null)
    const [files,setFiles] = useState([])
    const [userId,setUserId]= useState(null)

    useEffect(()=>{
        const getUser = async ()=>{
            const {data:{user}} = await supabase.auth.getUser()

            if(!user){
                toast.error("⚠️ Please log in to upload documents.");
                return
            }
            setUserId(user.id);
            
        }
        getUser();
    },[])
    

 const fetchFiles = useCallback(async ()=>{
            if(!userId) return;
            setLoadingFiles(true)
            console.log("Current userId:", userId);
            const {data,error} = await supabase.storage
            .from('documents')
            .list(`${userId}/`,{
            limit: 100
        })
         if(error){
            console.log('Error fetching files',error)
            toast.error("❌ Error fetching files");
            setFiles([])
        }else{
            const filteredFiles = data.filter(file => file.name !== '.emptyFolderPlaceholder')
            console.log('Fetched files',filteredFiles)
            setFiles(filteredFiles)
        }
        setLoadingFiles(false)
        },[userId]);
useEffect(()=>{
    if(userId){    
    fetchFiles();
    }
    },[userId,fetchFiles])

const handleUpload = async () =>{

        if(!file || !userId){
            toast.warn("⚠️ Please select a file & make sure you're logged in.")
            return
        }
        setLoadingUpload(true)
        const filepath = `${userId}/${file.name}`;
        const {data,error} = await supabase.storage
        .from('documents')
        .upload(filepath,file)

        if(error){
            console.log("Upload error",error);
            toast.error(`❌ Upload failed: ${error.message}`);
        }else{
            console.log('Upload successfully',data);
            toast.success('✅ file uploaded successfully');
            setFile(null);
            await fetchFiles();   
        }
       setLoadingUpload(false) 
    }
const getSignedUrl = async (fileName)=>{
    const {data,error} = await supabase.storage
    .from('documents')
    .createSignedUrl(`${userId}/${fileName}`,300)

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
        toast.error("❌ Download failed.");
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
    toast.success("⬇️ Download complete.");
    
}
const handleDelete = async (fileName)=>{
    const {error} = await supabase.storage
    .from('documents')
    .remove([`${userId}/${fileName}`])

    if(error){
        console.log('Delete error',error.message)
        toast.error("❌ Failed to delete file.")
    }
    else{
        console.log('File deleted successfully')
        toast.success("🗑️ File deleted successfully.")
        await fetchFiles();
    }
}

const handleShare = async (fileName) =>{
     const signedUrl = await getSignedUrl(fileName)

     if(!signedUrl){
        toast.error("❌ Failed to create share link.")
        return 
     }     

navigator.clipboard.writeText(signedUrl)
.then(()=>{
    toast.success("🔗 Share link copied to clipboard!")
})
.catch(()=>{
    toast.error(" link generated. copy manually" + signedUrl )
})
console.log("share link",signedUrl)
};
return (
  <div className="upload-container">
    <h2>Upload your Document</h2>
    <input
      type="file"
      className="upload-input"
      onChange={(e) => setFile(e.target.files[0])}
    />
    <button
      className="upload-button"
      onClick={handleUpload}
      disabled={loadingUpload}
    >
      {loadingUpload ? "Uploading..." : "Upload"}
    </button>

    <h3>📁 Uploaded Files</h3>

    <div className="file-grid">
      {files.length > 0 ? (
        files.map((file) => (
          <div
            key={file.name}
            className="file-card"
          >
            <p className="file-name">📄 {file.name}</p>
            <div className="file-actions">
              <button className="action-button" onClick={() => handlepreview(file.name)}>🔍 Preview</button>
              <button className="action-button" onClick={() => handleDownload(file.name)}>⬇️ Download</button>
              <button className="action-button" onClick={() => handleDelete(file.name)}>🗑️ Delete</button>
              <button className="action-button" onClick={() => handleShare(file.name)}>🔗 Share</button>
            </div>
          </div>
        ))
      ) : (
        <p>No files found</p>
      )}
    </div>
  </div>
);

};
export default Upload;