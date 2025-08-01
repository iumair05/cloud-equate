import { CloudVendor } from 'entities/enums';
import { AzureInputModel } from "entities/models";
import { AwsInputModel } from 'entities/models/quotation';
import { Col, Row } from 'react-bootstrap';
import AwsForm from './aws-form';
import AzureForm from './azure-form';
import GcpForm from './gcp-form';

interface IServerSelection {
  serverInstance: AwsInputModel,
  setServerInstance: React.Dispatch<React.SetStateAction<AwsInputModel>>,
  cloudVendor: CloudVendor | null
  serverInstanceAzure: AzureInputModel,
  setServerInstanceAzure: React.Dispatch<React.SetStateAction<AzureInputModel>>,

  serverInstanceGcp: any,
  setServerInstanceGcp: React.Dispatch<React.SetStateAction<any>>,
}

const ServerInstances = ({ serverInstance, setServerInstance, cloudVendor, serverInstanceAzure,
  setServerInstanceAzure, serverInstanceGcp, setServerInstanceGcp }: IServerSelection) => {


  return (
    <div>
      <Row>
        <Col className="mb-3">
          {cloudVendor === CloudVendor.AWS &&  <AwsForm serverInstance={serverInstance} setServerInstance={setServerInstance} cloudVendor={cloudVendor} />} 
          { cloudVendor === CloudVendor.AZURE && <AzureForm serverInstanceAzure={serverInstanceAzure} setServerInstanceAzure={setServerInstanceAzure} cloudVendor={cloudVendor} />}
          { cloudVendor === CloudVendor.GCP && <GcpForm serverInstanceGcp={serverInstanceGcp} setServerInstanceGcp={setServerInstanceGcp} cloudVendor={cloudVendor}  />}

        </Col>
      </Row>
    </div>
  );
};

export default ServerInstances;