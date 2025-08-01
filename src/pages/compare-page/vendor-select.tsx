// import { CloudVendor } from 'entities/enums'
// import { ChangeEventHandler } from 'react'
// import Form from 'react-bootstrap/Form'
// import { useTranslate } from "hooks";

// type PropTypes = {
//    value?: CloudVendor | null
//    onChange?: (value: CloudVendor) => void,
//    label?: string | null,
//    toolTipText? : string
// }
// const VendorSelect = ({ value, onChange, label, toolTipText }: PropTypes) => {
//    const t = useTranslate();
//    const handleChange: ChangeEventHandler<HTMLInputElement> = (e) => {
//       onChange && onChange(e.target.value as CloudVendor)
//    }

//    return (
//       <>
//          <Form.Label className='fw-semibold compare-region'>{label as string}</Form.Label>
//          <br />
//      {[CloudVendor.AWS, CloudVendor.GCP, CloudVendor.AZURE].map((vendor) => (
//         <Form.Check
//           key={vendor}
//           inline
//           type='radio'
//           value={vendor}
//           label={vendor==='AZURE'? t("pages.compare.azure"): vendor}
//           checked={value === vendor}
//           onChange={handleChange}
//         />
//       ))}
//     </>
//   )
// }

// export default VendorSelect

import React from "react";
import { CloudVendor } from "entities/enums";
import Form from "react-bootstrap/Form";
import Image from "react-bootstrap/Image";
import GcpIcon from 'assets/images/gcp.png'
import AmazonIcon from 'assets/images/amazon_cloudVendor_select.png'
import AzureIcon from 'assets/images/azure_cloudVendor_select.png'



type PropTypes = {
  value?: CloudVendor | null;
  onChange?: (value: CloudVendor) => void;
  label?: string | null;
  toolTipText?: string;
};

const vendorImages = {
  [CloudVendor.AWS]: AmazonIcon,
  [CloudVendor.GCP]: GcpIcon,
  [CloudVendor.AZURE]: AzureIcon,
};

const vendorStyles = {
  [CloudVendor.AWS]: "vendor-icon-aws",
  [CloudVendor.GCP]: "vendor-icon-gcp",
  [CloudVendor.AZURE]: "vendor-icon-azure",
};

const VendorSelect = ({ value, onChange, label, toolTipText }: PropTypes) => {
  const handleChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    onChange && onChange(e.target.value as CloudVendor);
  };

  return (
    <>
      <Form.Label className="fw-semibold">{label}</Form.Label>
      <div className="d-flex flex-row justify-content-start align-items-center">
        {[CloudVendor.AWS, CloudVendor.GCP, CloudVendor.AZURE].map((vendor) => (
          <div key={vendor} className={`custom-radio-button me-3 ${value === vendor ? "selected-vendor" : ""}`}>
            <Form.Check
              inline
              type="radio"
              value={vendor}
              id={`vendor-${vendor}`}
              checked={value === vendor}
              onChange={handleChange}
              className="visually-hidden"
            />
            <label htmlFor={`vendor-${vendor}`} className="d-flex align-items-center">
              <div className="vendor-icon-wrapper">
                <Image src={vendorImages[vendor]} width="30" height="30" className={`${vendorStyles[vendor]} me-2`} />
              </div>
            </label>
          </div>
        ))}
      </div>
    </>
  );
};

export default VendorSelect;
