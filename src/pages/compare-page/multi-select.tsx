

import React, { useEffect, useState } from "react";
import { MultiSelect } from "primereact/multiselect";
import { GcpOperatingSystem, OperatingSystem } from "entities/enums";

// Component
interface MultiOperatingSystemProps {
  setSelectedOS: React.Dispatch<React.SetStateAction<any>>;
  selectedOS: string | null;
  cloudVendor: any;
}
const MultiOperatingSystem: React.FC<MultiOperatingSystemProps> = ({
  setSelectedOS,
  selectedOS,
  cloudVendor, // Include the cloudVendor in the props
}) => {
  
  const [options, setOptions] = useState([]);
  
  // Adjust options based on cloud vendor
  useEffect(() => {
    
      let osOptions: any = [];
      osOptions = Object.values(OperatingSystem).map((os) => ({
        label: os,
        value: os,
      }));
      setOptions(osOptions);
    
  }, []); 

  return (
      
    <MultiSelect
      value={selectedOS}
      options={options}
      onChange={(e:any) => setSelectedOS(e.value)}
      optionLabel="label"
      placeholder="Select Operating System"
      display="chip"
      className="w-full md:w-full multi-select"
      disabled={options.length === 0}
    />
    
  );
};

export default MultiOperatingSystem;
