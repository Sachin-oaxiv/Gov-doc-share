import React from 'react'
import { supabase } from '../supabaseClient';
import { useState,useEffect } from 'react';

const Logins = ()=>{

const [email,setEmail] = useState('');
const [password, setPassword] = useState('');
const [islogin,setislogin]=useState(true);
const [loginuser,setloginuser]= useState(null);


const handleSubmit = async(e)=>{
    e.preventDefault()                // this cade helps to prevent refresh  from whole page
if(islogin){
    // this is for login
    const {data, error}= await supabase.auth.signInWithPassword({
        email,
        password
})
if(error){
   alert(error.message)
   console.log("There is an error in login")
}else{
    alert("Login successfull..")
    console.log(data)
}
// this code is for signup
}else{
const {data,error}= supabase.auth.signUp({email,password})
if(error){
    alert(error.message)
}else{
    alert("you successfully created an account")
    console.log(data)
}
}
}
useEffect(()=>{
    const checkUser = async ()=>{
        const {data} = await supabase.auth.getUser();
        setloginuser(data.user);
    } 
    checkUser();
},[])

const handleLogout = async()=>{
    supabase.auth.signOut();
    setloginuser(null)
};

    return(  
        <div style={{textAlign:'center',marginTop:'50px'}}>

           {loginuser ?(
            <>
            <h1>Welcome,{loginuser.email}</h1>
            <button onClick={handleLogout}> Logout</button>
            </>
        ):(
            <>       
            <h2>{islogin ? 'login' : 'signup'}</h2>
            
 <form onSubmit={handleSubmit}>

            <input type="email" 
            placeholder='Enter your mail' 
            value={email}
            onChange={(e)=> setEmail(e.target.value)}
            />
            <br /><br />

            <input type="password"
            placeholder='Enter your password'
            value={password}
            onChange={(e)=> setPassword(e.target.value)}
            />
            <br /><br />

            <button type='submit'>{islogin ? 'Login':'Signin'}</button>
</form>
           <button type='button'
            onClick={()=> setislogin(!islogin)}
            style={{ marginTop: '20px' }}
            >
                {islogin ? 'Regiser my account!':'Login to my account' }
            </button>
            
        </>
    
    )}
      
        </div>
    )
}


export default Logins