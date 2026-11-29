import {
  Button,
  FormControl,
  InputLabel,
  OutlinedInput,
  TextField,
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Modal from "../../pages/HelperPages/Modal";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
import { Formik, ErrorMessage, Form, FieldArray, Field } from "formik";
import axiosInstance from "../../ApiManager";
const dp_image = "/user.jpg";
const logo = "/logo.jpeg";
import toast from "react-hot-toast";
import { addMember } from "../../assets/FormSchema";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import Pagination from "../../pages/HelperPages/Pagination";
import { useNavigate } from "react-router-dom";
import VisibilityIcon from "@mui/icons-material/Visibility";
import {
  formatDateToDisplay,
  formatDateToInput,
} from "../.././assets/FrontendCommonFunctions";
// import ConfirmModal from "/HelperPages/ConfirmModal";
import ConfirmModal from "../../pages/HelperPages/Modal";

import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

export default function Billing() {
  const [showModal, setShowModal] = useState(false);
  const [showInvoice, setShowInvoice] = useState(false);
  const [invoice, setInvoice] = useState({});

  const [loading, setloading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [editMember, setEditMember] = useState({});
  const [search, setSearch] = useState("");
  const [rowSize, setRowSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [allMembers, setAllMembers] = useState([]);

  const [customerQuery, setCustomerQuery] = useState("");
  const [customerList, setCustomerList] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  // const totalPages = Math.ceil(totalCount / rowSize);

  const [confirmModalData, setConfirmModalData] = useState({
    open: false,
    answer: "",
  });
  const navigate = useNavigate();
  const headStyle = {
    fontWeight: "bold",
    color: "#fff",
    border: "1px solid #e0e0e0",
    textAlign: "center",
    fontWeight: "bold",
    backgroundColor: "#47478C",
    color: "#fff",
    position: "sticky",
    top: 0,
    zIndex: 100,
  };

  const bodyStyle = {
    border: "1px solid #e0e0e0",
    textAlign: "center",
    fontSize: "14px",
  };

  const handleSubmit = async (values) => {
    setSubmitLoading(true);

    var data = {
      ...values,
    };

    // return console.log(data, "data ");

    const res = editMember._id
      ? await axiosInstance.put(`api/update-invoice`, data)
      : await axiosInstance.post(`api/create-invoice`, data);

    setSubmitLoading(false);

    if (editMember._id) {
      const updatedMember = allMembers.map((folder) => {
        if (folder._id == values._id) {
          return res.data.invoiceDetails;
        }
        return folder;
      });
      setAllMembers(updatedMember);
    }

    //     const itemsText = data?.items
    //       ?.map(
    //         (item, index) =>
    //           `${index + 1}. ${item.pd_name} (${item.pd_code}) - ₹${item.price} ${item?.warranty} Warranty`,
    //       )
    //       .join("\n");

    //     const whatsappMessage = `
    // 🧾 *Bhatia Telecom Smartzone*

    // Hello *${data?.cr_name} Ji* 👋

    // ✅ Your Invoice Generated Successfully

    // 📄 Invoice No: ${res.data.invoiceDetails?.invoiceNumber}

    // 📅 Date: ${new Date(data?.bill_date).toLocaleDateString("en-IN")}

    // 📱 Products:
    // ${itemsText}

    // 💰 Total Amount: ₹${res.data.invoiceDetails?.totalAmount}

    // 💳 Payment Mode: ${data?.paymentMode}

    // 🙏 Thank you for shopping with us.

    // 📍 Bhatia Telecom Smartzone
    // Geeta Nagar Crossing, Kanpur
    // Infront of Metro Pillar No. 187

    // 📞 8726773631
    // `;

    //     const phone = data?.cr_phone_number?.replace(/\D/g, "");

    //     window.open(
    //       `https://api.whatsapp.com/send?phone=91${phone}&text=${encodeURIComponent(
    //         whatsappMessage,
    //       )}`,
    //       "_blank",
    //     );

    setShowModal(false);
    if (res.status == 201) {
      allMembers.unshift(res.data.invoiceDetails);
      setShowModal(false);
    }
  };

  const deleteMember = async (memberId) => {
    const userResponse = await showConfirmationModal();
    if (userResponse != "yes") return;
    const res = await axiosInstance.delete(`/api/gym/member`, {
      data: { memberId },
    });
    if (res.status == 200) {
      toast.success(res.data.message);

      const updatedMembers = allMembers.filter(
        (member) => member._id !== memberId,
      );
      setAllMembers(updatedMembers);
    } else toast.error(res.data.message);
  };

  const fetchData = async () => {
    try {
      setloading(true);

      const res = await axiosInstance.get("/api/get-invoices", {
        params: {
          search,
          page: currentPage,
          limit: rowSize,
        },
      });

      if (res.status === 200) {
        console.log(res.data, "====");
        setAllMembers(res.data.response);

        // Total invoices
        setTotalCount(res.data.pagination.totalInvoices);

        // Agar pagination state chahiye
        setTotalPages(res.data.pagination.totalPages);
      } else {
        setAllMembers([]);
        setTotalCount(0);
        setTotalPages(0);
      }
    } catch (error) {
      console.error("Error fetching invoices:", error);

      setAllMembers([]);
      setTotalCount(0);
      setTotalPages(0);
    } finally {
      setloading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, rowSize, currentPage]);

  const showConfirmationModal = () => {
    return new Promise((resolve) => {
      setConfirmModalData({
        open: true,
        onClose: (answer) => {
          resolve(answer);
        },
      });
    });
  };

  const handleSelectCustomer = (customer, props) => {
    props.setFieldValue("customerId", customer._id || "");
    props.setFieldValue("cr_name", customer.name || "");
    props.setFieldValue(
      "cr_phone_number",
      customer.phone_number?.toString() || "",
    );
    props.setFieldValue("cr_address", customer.address || "");

    setCustomerQuery(customer.name);
    setShowDropdown(false);
  };

  const handleCustomerSearch = async (value) => {
    setCustomerQuery(value);

    if (!value) {
      setCustomerList([]);
      return;
    }

    try {
      const res = await axiosInstance.get(`/api/search-cr?query=${value}`);

      setCustomerList(res.data);
      setShowDropdown(true);
    } catch (err) {
      console.error(err);
    }
  };
  return (
    <>
      <div className="d-flex justify-content-between">
        <div>
          <span
            className="mx-2"
            style={{
              fontSize: "26px",
              fontWeight: "bold",
              color: "#47478C",
            }}
          >
            Invoices
          </span>
        </div>
        <div>
          <TextField
            type="text"
            sx={{ width: "200px", mt: 1 }}
            size="small"
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="search"
          ></TextField>

          <button
            className="mainColor btn text-white m-2"
            onClick={() => {
              (setEditMember({}), setShowModal(true));
            }}
          >
            Create Invoice
          </button>
        </div>
      </div>
      <div className="">
        <div
          className="scrollable-container"
          // style={{ minHeight: "75.5vh", maxHeight: "75.5vh" }}
        >
          <div className="d-flex flex-wrap mt-1">
            {loading ? (
              <>
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ minHeight: "70vh", minWidth: "80vw" }}
                >
                  <div className="loader"></div>
                </div>
              </>
            ) : allMembers.length > 0 ? (
              <TableContainer
                component={Paper}
                sx={{
                  borderRadius: 2,
                  boxShadow: 3,
                  maxHeight: "75vh",
                }}
              >
                <Table aria-label="invoice table">
                  <TableHead>
                    <TableRow
                      className="mainColor"
                      sx={
                        {
                          // backgroundColor: "#1976d2",
                        }
                      }
                    >
                      <TableCell sx={headStyle}>S.No.</TableCell>
                      <TableCell sx={headStyle}>Invoice Number</TableCell>
                      <TableCell sx={headStyle}>Invoice Date</TableCell>
                      <TableCell sx={headStyle}>Customer Name</TableCell>
                      <TableCell sx={headStyle}>Customer Contact</TableCell>
                      <TableCell sx={headStyle}>Total Items</TableCell>
                      <TableCell sx={headStyle}>Bill Amount</TableCell>
                      <TableCell sx={headStyle}>Action</TableCell>
                    </TableRow>
                  </TableHead>

                  <TableBody>
                    {allMembers.map((row, index) => (
                      <TableRow key={row._id} hover>
                        <TableCell sx={bodyStyle}>{index + 1}</TableCell>
                        <TableCell sx={bodyStyle}>
                          {row.invoiceNumber}
                        </TableCell>
                        <TableCell sx={bodyStyle}>
                          {new Date(row.bill_date).toLocaleDateString()}
                        </TableCell>

                        <TableCell sx={bodyStyle}>{row.cr_name}</TableCell>
                        <TableCell sx={bodyStyle}>
                          {row.cr_phone_number}
                        </TableCell>

                        <TableCell sx={bodyStyle}>
                          {row.items?.length}
                        </TableCell>
                        <TableCell sx={bodyStyle}>
                          ₹ {row.totalAmount}
                        </TableCell>
                        <TableCell sx={bodyStyle}>
                          <button
                            className="btn text-primary mx-2"
                            onClick={() => {
                              (setEditMember(row), setShowModal(true));
                            }}
                          >
                            <ModeEditIcon></ModeEditIcon>
                          </button>
                          <button
                            onClick={() =>
                              navigate("/view-invoice", {
                                state: { invoice: row },
                              })
                            }
                            className="btn btn-sm btn-primary"
                          >
                            <VisibilityIcon></VisibilityIcon>
                          </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            ) : (
              <>
                <div
                  className="d-flex justify-content-center align-items-center"
                  style={{ minHeight: "70vh", minWidth: "80vw" }}
                >
                  <h5 style={{ color: "#47478C" }}>No Bills Found !</h5>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      <Pagination
        setRowSize={setRowSize}
        rowSize={rowSize}
        setCurrentPage={setCurrentPage}
        currentPage={currentPage}
        totalPages={totalPages}
      ></Pagination>

      {showModal && (
        <Modal
          setShowModal={setShowModal}
          title={`${editMember._id ? "Edit" : "Create"} Invoice`}
        >
          <Formik
            initialValues={
              editMember._id
                ? { ...editMember }
                : {
                    paymentMode: "cash",
                    customerId: "",
                    cr_name: "",
                    cr_phone_number: "",
                    cr_address: "",
                    bill_date: new Date(),
                    isGst: "",
                    items: [
                      {
                        pd_name: "",
                        pd_code: "",
                        price: "",
                        warranty: "",
                      },
                    ],
                  }
            }
            // enableReinitialize
            onSubmit={(values) => handleSubmit(values)}
          >
            {(props) => (
              <Form>
                <div className="container">
                  <div className="row">
                    {/* 🔍 SEARCH CUSTOMER (Formik controlled) */}
                    <div
                      className="col-md-6 mb-2"
                      style={{ position: "relative" }}
                    >
                      <label>Search Customer</label>
                      <input
                        type="text"
                        className="form-control"
                        name="cr_name"
                        placeholder="Search by name or phone"
                        value={props.values.cr_name}
                        onChange={(e) => {
                          props.setFieldValue("cr_name", e.target.value);
                          props.setFieldValue("customerId", "");
                          props.setFieldValue("cr_phone_number", "");
                          props.setFieldValue("cr_address", "");

                          handleCustomerSearch(e.target.value);
                        }}
                        onBlur={() =>
                          setTimeout(() => setShowDropdown(false), 200)
                        }
                      />

                      {/* ✅ DROPDOWN */}
                      {showDropdown && customerList.length > 0 && (
                        <div className="dropdown-box">
                          {customerList.map((cust) => (
                            <div
                              key={cust._id}
                              className="dropdown-item"
                              onMouseDown={(e) => {
                                e.preventDefault(); // 🔥 important
                                handleSelectCustomer(cust, props);
                              }}
                            >
                              {cust.name} - {cust.phone_number}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* 📞 PHONE */}
                    <div className="col-md-3">
                      <label>Phone Number</label>
                      <input
                        type="text"
                        className="form-control"
                        name="cr_phone_number"
                        value={props.values.cr_phone_number}
                        disabled={props.values.customerId}
                        onChange={(e) => {
                          if (e.target.value.length <= 10) {
                            props.setFieldValue(
                              "cr_phone_number",
                              e.target.value,
                            );
                          }
                        }}
                      />
                    </div>

                    <div className="col-md-3">
                      <label>Invoice For</label>
                      <select
                        className="form-control"
                        name={`invoiceFor`}
                        value={props.values.invoiceFor}
                        onChange={props.handleChange}
                      >
                        {/* <option value="">Select</option> */}
                        <option value="Accessories"> Accessories</option>
                        <option value="Phone">Mobile Phone</option>
                      </select>
                    </div>

                    {/* 📍 ADDRESS */}
                    {/* <div className="col-md-6">
                      <label>Address</label>
                      <input
                        type="text"
                        className="form-control"
                        name="cr_address"
                        value={props.values.cr_address}
                        disabled={props.values.customerId}
                        onChange={props.handleChange}
                      />
                    </div> */}

                    <hr className="my-3" />
                    {/* <h5 style={{ color: "#47478C" }} className="text-center mt-4">Products</h5> */}

                    {/* 📦 PRODUCTS */}
                    <FieldArray name="items">
                      {({ push, remove }) => (
                        <>
                          {props.values.items.map((item, index) => (
                            <div className="row mt-2" key={index}>
                              <div className="col-md-3">
                                <label>Product Name</label>
                                <input
                                  type="text"
                                  className="form-control"
                                  name={`items.${index}.pd_name`}
                                  value={item.pd_name}
                                  onChange={props.handleChange}
                                  placeholder="Product Name"
                                />
                              </div>

                              <div className="col-md-3">
                                <label>
                                  {props.values.invoiceFor == "Phone"
                                    ? "IMEI"
                                    : "Model "}
                                </label>
                                <input
                                  type="text"
                                  className="form-control"
                                  name={`items.${index}.pd_code`}
                                  value={item.pd_code}
                                  onChange={props.handleChange}
                                  // placeholder="Model"
                                />
                              </div>

                              {/* <div className="col-md-1 "></div> */}

                              <div className="col-md-3">
                                <label>Price</label>
                                <input
                                  type="number"
                                  className="form-control"
                                  name={`items.${index}.price`}
                                  value={item.price}
                                  onChange={props.handleChange}
                                  placeholder="Price"
                                />
                              </div>

                              <div className="col-md-3">
                                <label>warranty</label>
                                <select
                                  className="form-control"
                                  name={`items.${index}.warranty`}
                                  value={item.warranty}
                                  onChange={props.handleChange}
                                >
                                  <option value="">Select</option>
                                  <option value="NA">Na</option>
                                  <option value="1 Month"> 1 Month</option>
                                  <option value="2 Months">2 Month</option>
                                  <option value="3 Months">3 Months</option>
                                  <option value="4 Months">4 Months</option>
                                  <option value="5 Months">5 Months</option>
                                  <option value="6 Months">6 Months</option>
                                  <option value="9 Months">9 Months</option>
                                  <option value="12 Months">12 Months</option>
                                </select>
                              </div>

                              {props.values.items.length > 1 && (
                                <div className="col-md-1 mt-2">
                                  <button
                                    type="button"
                                    className="btn btn-danger"
                                    onClick={() => remove(index)}
                                  >
                                    ✕
                                  </button>
                                </div>
                              )}
                            </div>
                          ))}

                          <button
                            type="button"
                            className="btn btn-outline-primary mt-3"
                            disabled={props.values.items.length > 3}
                            onClick={() =>
                              push({
                                pd_name: "",
                                pd_code: "",
                                price: "",
                                warranty: "",
                              })
                            }
                          >
                            ➕ Add Product
                          </button>
                        </>
                      )}
                    </FieldArray>

                    {/* 📅 BILL DATE */}
                    <div className="col-md-6 mt-3">
                      <label>Bill Date</label>
                      <input
                        type="date"
                        className="form-control"
                        value={
                          props.values.bill_date
                            ? formatDateToInput(props.values.bill_date)
                            : ""
                        }
                        onChange={(e) =>
                          props.setFieldValue("bill_date", e.target.value)
                        }
                      />
                    </div>

                    {/* 💰 PAYMENT */}
                    <div className="col-md-6 mt-3">
                      <label>Payment Mode</label>
                      <select
                        className="form-control"
                        value={props.values.paymentMode}
                        onChange={(e) =>
                          props.setFieldValue("paymentMode", e.target.value)
                        }
                      >
                        <option value="cash">Cash</option>
                        <option value="online">UPI </option>
                        <option value="online">Card</option>
                        <option value="online">EMI</option>
                      </select>
                    </div>

                    <div className="col-md-3 mt-3">
                      <label>Gst Bill</label>
                      <input
                        type="checkbox"
                        className="mx-2"
                        name="isGst"
                        checked={
                          props.values.isGst === true ||
                          props.values.isGst === "true"
                        }
                        onChange={(e) => {
                          props.setFieldValue("isGst", e.target.checked);
                        }}
                      />
                    </div>

                    {/* 🚀 SUBMIT */}
                    <div className="text-center mt-4">
                      <button
                        className="btn btn-primary"
                        type="submit"
                        disabled={submitLoading}
                      >
                        {submitLoading ? "Submitting please Wait" : "Submit"}
                      </button>
                    </div>
                  </div>
                </div>
              </Form>
            )}
          </Formik>
        </Modal>
      )}

      {showInvoice && (
        <Modal
          setShowModal={setShowInvoice}
          //   otherFunc={setEditMember}
          title={""}
        >
          <div className="container invoice-wrapper my-4">
            <div className="invoice-box p-4">
              {/* Header */}
              <div className="row mb-3">
                <div className="col-md-6">
                  <h5 className="fw-bold">Bhatia Telecom Smartzone</h5>
                  <p className="mb-0 small">
                    Shop 62A Geeta Nagar <br />
                    Kanpur, Uttar Pradesh 208002
                    <br />
                    8726773631
                    <br />
                    <strong>GSTIN:</strong> 09DQMPB7855K1Z6
                  </p>
                </div>

                <div className="col-md-6 text-end">
                  <h3 className="text-primary fw-bold">
                    <img src={logo} alt="" height={"100px"} width={"130px"} />
                  </h3>
                </div>
              </div>

              {/* Invoice Info */}
              <div className="row border-top border-bottom py-2 small">
                <div className="col-md-6">
                  <p>
                    <strong>Invoice No:</strong> {invoice.invoiceNumber}
                  </p>
                  <p>
                    <strong>Invoice Date:</strong>{" "}
                    {invoice?.bill_date.split("T")[0]}
                  </p>

                  <p>
                    <strong>Payment Mode:</strong> {invoice?.paymentMode}
                  </p>
                </div>
                <div className="col-md-6">
                  <strong>Bill To:</strong>
                  <p className="mb-0">
                    Mr./Ms {invoice?.cr_name}
                    <br />
                    {invoice?.cr_address}
                    <br />
                    Mob - {invoice?.cr_phone_number}
                  </p>
                </div>
              </div>

              {/* Items Table */}
              <div className="table-responsive mt-4">
                <table className="table table-bordered small">
                  <thead className="table-light">
                    <tr>
                      <th>#</th>
                      <th>Description</th>
                      <th>HSN</th>
                      <th>Qty</th>
                      <th>Rate</th>
                      <th>CGST 9%</th>
                      <th>SGST 9%</th>
                      <th>Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoice?.items.map((item, key) => {
                      return (
                        <tr>
                          <td>{key + 1}</td>
                          <td>{item?.pd_name}</td>
                          <td>{item?.pd_code}</td>
                          <td>{1}</td>
                          <td>{item?.price}</td>
                          <td>{0.0}</td>
                          <td>{0.0}</td>
                          <td>{item.price}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Summary */}
              <div className="row mt-3">
                <div className="col-md-6 small">
                  <p>
                    <strong>Total in Words:</strong>
                    <br />
                    Indian Rupees One Lakh Twenty Five Thousand Only
                  </p>

                  <p className="mt-4">
                    <strong>Bank Details:</strong>
                    <br />
                    A/C Name: Bhatia Telecom Smartzone
                    <br />
                    Bank: Bank of Baroda
                    <br />
                    A/C Type: Current
                  </p>
                </div>

                <div className="col-md-6">
                  <table className="table table-bordered small">
                    <tbody>
                      <tr>
                        <td>Sub Total</td>
                        <td className="text-end">₹ {invoice.totalAmount}</td>
                      </tr>
                      <tr>
                        <td>CGST (9%)</td>
                        <td className="text-end">₹0</td>
                      </tr>
                      <tr>
                        <td>SGST (9%)</td>
                        <td className="text-end">₹0</td>
                      </tr>
                      <tr className="fw-bold">
                        <td>Total</td>
                        <td className="text-end">₹ {invoice?.totalAmount}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Footer */}
              <div className="text-end mt-5 small">
                <p>For Bhatia Telecom Smartzone</p>
                <p className="fw-bold">Authorised Signatory</p>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {confirmModalData.open && (
        <ConfirmModal
          title={"Are You Sure You Want to Delete"}
          setConfirmModalData={setConfirmModalData}
          onClose={confirmModalData.onClose}
        ></ConfirmModal>
      )}
    </>
  );
}
