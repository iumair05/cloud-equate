import React, { useState } from "react";
import { Container, Row, Col, Form, Table, Modal, Pagination } from "react-bootstrap";
import { CustomInput, CustomButton } from "components";
import { useQuery, useLazyQuery, useMutation } from "@apollo/client";
import { GETSERVERCATALOGUE, CATALOGUE_DETAIL } from "../../graphql/queries/server-catalogue";
import {CREATESERVERCATALOGUE, DELETESERVERCATALOGUE} from "../../graphql/mutations/server-catalogue.mutations"
import { FaEdit, FaTrash, FaUpload, FaCheck } from "react-icons/fa"; // Add FaUpload and FaCheck
import { useFormWithYup, Yup } from "hooks"; // Assuming you have these hooks
import { ToasterHelper } from "utils/toaster.helper"; // Assuming you have this utility


type ServerCatalogue = {
  serviceName: string;
  size: string;
  database: string
}

// import { Pagination } from "react-bootstrap";

export default function ServerCataloguePage() {
  const [searchString, setSearchString] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { loading, error, data, refetch } = useQuery(GETSERVERCATALOGUE, {
    variables: { searchString, page, pageSize }
  });
  const [getCatalogueDetail] = useLazyQuery(CATALOGUE_DETAIL);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishItemId, setPublishItemId] = useState<number | null>(null);
  const [publishedItems, setPublishedItems] = useState<number[]>([]);

  const [deleteServerCatalogue] = useMutation(DELETESERVERCATALOGUE, {
    onCompleted: async () => {
      ToasterHelper.success("server deleted successfully");
    },
    onError: async (error) => {
      console.log(error);
      ToasterHelper.error("error while deleteing server");
    },
  });


  const schema = Yup.object().shape({
    serviceName: Yup.string().required("Service Name is required"),
    size: Yup.string().required("Size is required"),
    database: Yup.string().required("Database is required"),
  });

  const [createServerCatalogue, { loading: createLoading }] = useMutation(CREATESERVERCATALOGUE, {
    onCompleted: async (data) => {
      console.log("Catalogue created successfully:", data);
      ToasterHelper.success("Catalogue created successfully");
      await refetch({ searchString, page, pageSize });
      reset();
    },
    onError: (error) => {
      console.error("Error creating catalogue:", error);
      ToasterHelper.error("Error creating catalogue");
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useFormWithYup<ServerCatalogue>({
    validationSchema: schema,
    onSubmit: async (data) => {
      const input = {
        serviceName: data.serviceName,
        size: data.size,
        database: data.database,
      };

      console.log(input);
      createServerCatalogue({ variables: { input } });
    },
  });


  if (loading) return <p>Loading...</p>;
  if (error) return <p>Error: {error.message}</p>;

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
  // Sort the data by createdAt in descending order
  const sortedData = [...data.getServerCatalogueList].sort((a, b) => 
    parseInt(b.createdAt) - parseInt(a.createdAt)
  );

    setSearchString(e.target.value);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
  };



  const handleEdit = (id: number) => {
    // Implement edit logic here
    console.log(`Editing catalogue with ID: ${id}`);
  };


  const handleDelete = (id: number) => {
    setDeleteItemId(id);
    setShowDeleteModal(true);
  };

  const confirmDelete = async() => {
    if (deleteItemId) {
      // Implement actual delete logic here
      const response = await deleteServerCatalogue({
        variables: { id: deleteItemId },
      });
      await refetch();
      console.log(`Deleting catalogue with ID: ${deleteItemId}`);
    }
    setShowDeleteModal(false);
    setDeleteItemId(null);
  };

  const handlePublishUnpublish = (id: number) => {
    setPublishItemId(id);
    setShowPublishModal(true);
  };

  const confirmPublishUnpublish = () => {
    if (publishItemId) {
      if (publishedItems.includes(publishItemId)) {
        // Unpublish logic
        console.log(`Unpublishing catalogue with ID: ${publishItemId}`);
        setPublishedItems(publishedItems.filter(id => id !== publishItemId));
      } else {
        // Publish logic
        console.log(`Publishing catalogue with ID: ${publishItemId}`);
        setPublishedItems([...publishedItems, publishItemId]);
      }
    }
    setShowPublishModal(false);
    setPublishItemId(null);
  };

  const handleServiceNameClick = async (id: string) => {
    try {
      const { data } = await getCatalogueDetail({ variables: { catalogueId: id } });
      // Handle the catalogue detail data here
      console.log("Catalogue detail:", data.getCatalogueDetail);
      // You can open a modal or navigate to a detail page here
    } catch (error) {
      console.error("Error fetching catalogue detail:", error);
    }
  };

  // console.log("Data received:", data); // Log the entire data object

  // Ensure catalogueList is always an array
  const catalogueList = Array.isArray(data?.getServerCatalogueList.data) 
    ? data.getServerCatalogueList.data 
    : [];

  console.log("Catalogue list:", catalogueList);

  return (
    <Container className="py-5">
      <Row>
        <Col md={6}>
          <h2>Server Catalogue</h2>
          <Table striped bordered hover>
            <thead>
              <tr>
                <th>Service Name</th>
                 <th>Sizes available</th>
                {/* <th>Database</th> */}
                <th>Actions</th> {/* Add this new header */}
              </tr>
            </thead>
            <tbody>
              {catalogueList.map((item: any) => (
                <tr key={item.id}>
                  <td>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        handleServiceNameClick(item.id);
                      }}
                      style={{ cursor: 'pointer', textDecoration: 'underline' }}
                    >
                      {item.serviceName}
                    </a>
                  </td>
                  <td>{item.serverSizes.length}</td>
                  {/* <td>{item.database}</td>  */}
                  <td>
                    <CustomButton variant="link" onClick={() => handleEdit(item.id)}>
                      <FaEdit />
                    </CustomButton>
                    <CustomButton variant="link" onClick={() => handleDelete(item.id)}>
                      <FaTrash />
                    </CustomButton>
                    <CustomButton variant="link" onClick={() => handlePublishUnpublish(item.id)}>
                      {publishedItems.includes(item.id) ? <FaCheck /> : <FaUpload />}
                    </CustomButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Col>
        <Col md={6}>
          <Form onSubmit={handleSubmit} className="mt-4" noValidate>
            <CustomInput
            controlId="serviceName"
              type="text"
              label="Service Name"
              {...register("serviceName")}
              errorMessage={errors.serviceName?.message}
              isInvalid={!!errors.serviceName}
              hookForm={register("serviceName")}
            />
            <CustomInput
            controlId="size"
              type="text"
              label="Size"
              {...register("size")}
              errorMessage={errors.size?.message}
              isInvalid={!!errors.size}
              hookForm={register("size")}
            />
            <CustomInput
            controlId="database"
              type="text"
              label="Database"
              {...register("database")}
              errorMessage={errors.database?.message}
              isInvalid={!!errors.database}
              hookForm={register("database")}
            />
            <CustomButton variant="primary" type="submit" isLoading={createLoading}>
              Submit
            </CustomButton>
          </Form>
        </Col>
      </Row>
      
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>Are you sure you want to delete this item?</Modal.Body>
        <Modal.Footer>
          <CustomButton variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </CustomButton>
          <CustomButton variant="danger" onClick={confirmDelete}>
            Delete
          </CustomButton>
        </Modal.Footer>
      </Modal>
      
      <Modal show={showPublishModal} onHide={() => setShowPublishModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>
            {publishItemId && publishedItems.includes(publishItemId) ? 'Confirm Unpublish' : 'Confirm Publish'}
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {publishItemId && publishedItems.includes(publishItemId)
            ? 'Are you sure you want to unpublish this item?'
            : 'Are you sure you want to publish this item?'}
        </Modal.Body>
        <Modal.Footer>
          <CustomButton variant="secondary" onClick={() => setShowPublishModal(false)}>
            Cancel
          </CustomButton>
          <CustomButton variant="primary" onClick={confirmPublishUnpublish}>
            {publishItemId && publishedItems.includes(publishItemId) ? 'Unpublish' : 'Publish'}
          </CustomButton>
        </Modal.Footer>
      </Modal>
    </Container>
  );
}