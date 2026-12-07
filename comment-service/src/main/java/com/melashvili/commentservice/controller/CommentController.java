package com.melashvili.commentservice.controller;

import com.melashvili.commentservice.model.AddCommentDTO;
import com.melashvili.commentservice.model.Comment;
import com.melashvili.commentservice.service.CommentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/rest/comments")
public class CommentController {

    private CommentService commentService;

    @Autowired
    public void setCommentService(CommentService commentService) {
        this.commentService = commentService;
    }

    @RequestMapping(method = RequestMethod.POST, path = "/add")
    public ResponseEntity<?> addComment(@RequestBody AddCommentDTO addCommentDTO) {
        String content = addCommentDTO.getContent();
        if (addCommentDTO.getPostId() == null || addCommentDTO.getAuthor() == null
                || addCommentDTO.getAuthor().isBlank() || content == null || content.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("msg", "postId, author and content are required"));
        }
        if (content.trim().length() > 255) {
            return ResponseEntity.badRequest().body(Map.of("msg", "Comment must be 255 characters or fewer"));
        }
        return new ResponseEntity<>(commentService.addComment(addCommentDTO), HttpStatus.CREATED);
    }

    @CrossOrigin(origins = "http://localhost:5000", allowCredentials = "true")
    @RequestMapping(path = "/get/{id}")
    public ResponseEntity<List<Comment>> findAllComments(@PathVariable Long id) {
        return new ResponseEntity<>(commentService.getAllById(id), HttpStatus.OK);
    }
}
