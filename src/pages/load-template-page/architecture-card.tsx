import Architecture1 from "assets/images/cloud 1.png";
import sap from "assets/images/cloud-sap.png"
import Architecture2 from "assets/images/archi.png";
import secteledArchi from "assets/images/archi1.png"
import Architecture3 from "assets/images/architecture3.png";
import selectedArchi from "assets/images/architecture.png"
// import { useTranslate } from "hooks";
import { t } from "i18next";


interface ArchitectureCardProps {
  onSystemSelect: (name: string) => void;
  selectedSystem: any;
}
 
const ArchitectureOptions = [
  {
    name: "SAP_RISE",
    packageName: "SAP RISE",
    logo: sap,
    selectedLogo:  Architecture1,
  },

  {
    name: "HIGH_AVAILABILITY",
    packageName: "High Availability",
    logo: Architecture2,
    selectedLogo:secteledArchi,
  },
  {
    name: "COST_OPTIMIZED",
    packageName: "Cost Optimized",
    logo: Architecture3,
    selectedLogo:selectedArchi,
    
  },
];

const ArchitectureCard = ({
  onSystemSelect,
  selectedSystem,
}: ArchitectureCardProps) => {

  const selectedPackageName = ArchitectureOptions.find(option => option.name === selectedSystem)?.packageName;
// const t = useTranslate();

  return (
    <div style={{ display: "flex" }}>
      {ArchitectureOptions.map((item, index) => (
        <div
        key={index}
          className="architecture-card"
          style={{
             cursor:"pointer",
            backgroundColor: selectedSystem === item.name ? "#0d61bb" : "#f3f3f3",
         
          }}
          onClick={() => onSystemSelect(item.name)}
        >
          <div className="archi" >
            <img
              // src={item.logo}
              src={selectedSystem === item.name ? item.selectedLogo : item.logo}
              alt={`${item.name} Logo`}
              style={{ maxWidth: "50px", margin: "20px auto" }}
            />
            <p
              className="architecture-heading"
              style={{

               color: selectedPackageName === item.packageName ? "white" : "black",
              }}
            >
              {item.packageName}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
export default ArchitectureCard;
