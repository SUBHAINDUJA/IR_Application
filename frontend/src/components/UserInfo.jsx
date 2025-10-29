import React from "react";

function UserInfo({ name, dept, designation }) {
  return (
    <div className="user-info">
      <h3>{name}</h3>
      <p>{designation}</p>
      <p>{dept} Department</p>
    </div>
  );
}

export default UserInfo;
