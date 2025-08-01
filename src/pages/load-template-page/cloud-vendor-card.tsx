import Group from "assets/images/amazon.png";
import google from "assets/images/image 9 (1).png";
import Azure from "assets/images/image 22 (1).png";

interface CloudVendorCardProps {
  onVendorSelect: (vendor: string) => void;
  selectedVendor: any;
}
const cloudServices = [
  {
    vendor: "GCP",
    logo: google,
  },

  {
    vendor: "AZURE",
    logo: Azure,
  },
  {
    vendor: "AWS",
    logo: Group,
  },
];

const CloudVendorCard = ({
  onVendorSelect,
  selectedVendor,
}: CloudVendorCardProps) => {
 
  return (
    <div style={{ display: "flex" }}>
      {cloudServices.map((service, index) => (
        <div
          className="cloud-card"
          onClick={() => onVendorSelect(service.vendor)}
          style={{
            cursor:"pointer",
            backgroundColor:
              selectedVendor === service.vendor ? "#fff5e6" : "#f3f3f3",
            border:
              selectedVendor === service.vendor
                ? " 1px solid #ff9704"
                : "#f3f3f3",
          }}
        >
          <img
            src={service.logo}
            alt={`${service.vendor} Logo`}
            style={{ maxWidth: "150px" }}
          />
        </div>
      ))}
    </div>
  );
};
export default CloudVendorCard;
