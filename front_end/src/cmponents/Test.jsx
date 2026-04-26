import React, { useEffect } from 'react'
import axios from 'axios'

export default function Test() {

  const token = localStorage.getItem("token");

  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/getSites", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then(res => {
      console.log(res.data);
    })
    .catch(err => {
      console.error(err);
    });
  }, []); // 👈 runs only once
  console.log(localStorage.getItem("role", role))

  return (
    <div>Test token {token}</div>
  )
}