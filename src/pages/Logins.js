import React from 'react'
import { supabase } from '../supabaseClient';
import { useState,useEffect } from 'react';
import { useNavigate } from 'react-router-dom'
import "./login.css";

const Logins = ()=>{

const [email,setEmail] = useState('');
const [password, setPassword] = useState('');
const [islogin,setislogin]=useState(true);
const [loginuser,setloginuser]= useState(null);
const navigate = useNavigate();


const handleSubmit = async(e)=>{
    e.preventDefault()                // this code helps to prevent refresh  from whole page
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
    setloginuser(data.user);
    navigate('/upload')
    
}
// this code is for signup
}else{
const {data,error}= supabase.auth.signUp({email,password})
if(error){
    alert(error.message)
}else{
    alert("Check your Email for confirmation")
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
       <div className="login-container">
  {loginuser ? (
    <div className="login-box">
      <h1>Welcome, {loginuser.email}</h1>
      <button className="login-button" onClick={handleLogout}>Logout</button>
    </div>
  ) : (
    <div className="login-box">
      <h2>{islogin ? 'Login' : 'Signup'}</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          className="login-input"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          className="login-input"
          placeholder="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit" className="login-button">
          {islogin ? 'Login' : 'Sign Up'}
        </button>
      </form>

      <button
        type="button"
        className="login-link"
        onClick={() => setislogin(!islogin)}
      >
        {islogin ? 'Register my account!' : 'Login to my account'}
      </button>
    </div>
  )}
</div>

    )
}


export default Logins