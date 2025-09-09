import React from "react";

const Footer = () => {
  return (
    <footer className="text-center py-6 bg-gray-100 border-t text-gray-600 text-sm">
      © {new Date().getFullYear()} DetectOne. All rights reserved.
    </footer>
  );
};

export default Footer;
