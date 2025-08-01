import { useState, useEffect } from "react";
import { Row, Col, Form, Alert, Container } from "react-bootstrap";
import { CustomButton, CustomInput } from "components";
import { useTranslate, useFormWithYup, Yup } from "hooks";
import { StorageHelper, StorageKeys } from "utils"; // Adjust the import path as needed
import { NotFound } from "pages";
import { useNavigate } from "react-router-dom"; // Add this import

type FormData = {
  // Define your admin form fields here
};

export default function AdminPage() {
  const t = useTranslate();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  const navigate = useNavigate(); // Add this line

  useEffect(() => {
    const user = StorageHelper.get(StorageKeys.User);
    setIsAdmin(!!(user?.isAdmin) || false);
    setIsLoading(false);
  }, []);

  const schema = Yup.object().shape({
    // Define your validation schema here
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useFormWithYup<FormData>({
    validationSchema: schema,
    onSubmit: (data: FormData) => {
      // Handle form submission
      console.log(data);
      handleShowSuccessMessage();
    },
  });

  const handleShowSuccessMessage = () => {
    setShowSuccessMessage(true);
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAdmin) {
    return <NotFound />;
  }

  return (
    <div>
      <div className="container-main" style={{ marginBottom: "100px" }}>
        <Container>
          <Row className="py-5">
            <Col md={8}>
              <h3 className="heading mb-4" id="admin-heading">
                Admin Panel
              </h3>
              <Form
                className="mb-5"
                id="adminForm"
                name="adminForm"
                noValidate
                onSubmit={handleSubmit}
              >
                {/* Add your form fields here */}
                <Row>
                  <Col md={12}>
                    <CustomButton
                      variant="primary"
                      onClick={() => navigate("/admin/server-catalogue")}
                    >
                      Server Catalogue
                    </CustomButton>
                  </Col>
                </Row>
              </Form>
            </Col>
          </Row>
        </Container>
      </div>
      {/* <Footer /> */}
    </div>
  );
}