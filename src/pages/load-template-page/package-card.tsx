
import Line from "assets/images/Line.png";
import { useTranslate } from "hooks";

import { UserHelper } from "utils";
interface PackageCardProps {
  onPackageSelect: () => void;
  selectedPackageId:any;
  selectedVendor:any
}

const PackageCard = ({ data,onPackageSelect,selectedPackageId ,  selectedVendor}: any) => {
  const reportsData = UserHelper.getRegions();
  const t = useTranslate();


  



  if (!data) {
    return <div>Loading package options...</div>;
  }

  const handleClick = (packageId:any) => {
    onPackageSelect(packageId);

  };

  

  return (
    <div style={{ display: "flex" }}>
      {data?.listTemplatePackages?.length > 0
        ? data?.listTemplatePackages?.map((pack: any,index:number) => (
            <div className="package-card" key={index} onClick={() => handleClick(pack.id)}
            
            style={{
              cursor:"pointer",
              backgroundColor: selectedPackageId === pack.id ? "#0d61bb" : "#f3f3f3",
              color: selectedPackageId === pack.id ? "white" : "black",
            }}>
              <h3 className="loadtemplet-heading">{pack.packageSizeName}</h3>
              <img src={Line} />
              {/* <p className="package-h">
              {t("pages.loadTemplate.primaryRegion")}
                <br />
                <span className="package-subheading">
                  {(() => {
                    const region = reportsData?.regions?.find(
                      (region: any) =>
                        region.id === Number(pack.primaryRegionId)
                    );

                    if (region) {
                      return region.code;
                    } else {
                      return "";
                    }
                  })()}
                </span>
              </p>
              <p className="package-h" >
                
                {t("pages.loadTemplate.backupRegion")}
                <br />
                <span className="package-subheading">
                  {(() => {
                    const region = reportsData?.regions?.find(
                      (region: any) => region.id === Number(pack.backupRegionId)
                    );

                    if (region) {
                      return region.code;
                    } else {
                      return "";
                    }
                  })()}
                </span>
              </p> */}
            </div>
          ))
        : <div className="cloud-card" style={{height:"210px",width:"760px"}}>
      {t("pages.loadTemplate.NoPackageExist")}
        </div>}
    </div>
  );
};

export default PackageCard;
